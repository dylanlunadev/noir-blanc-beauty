import { Router } from 'express';
import type { Category, Prisma, SkinType, Subcategory } from '@prisma/client';
import { z } from 'zod';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from './db.js';
import { requireAuth, requireAdmin, type AuthRequest } from './middleware.js';
import { consumeFEFO } from './services/fefo.js';
const router = Router();
const registerSchema = z.object({ email: z.string().email(), password: z.string().min(8), username: z.string().min(3).optional(), name: z.string().min(2).optional(), acceptedTerms: z.boolean() });
router.post('/auth/register', async (req, res, next) => {
    try {
        const parsed = registerSchema.parse(req.body);
        const d = { ...parsed, email: parsed.email.trim().toLowerCase(), username: parsed.username?.trim().toLowerCase() };
        if (!d.acceptedTerms)
            return res.status(400).json({ message: 'Debes aceptar los términos' });
        const admins = (process.env.ADMIN_SPECIAL_EMAILS || '').split(',').map(x => x.trim().toLowerCase());
        const identity = (d.username || '').toLowerCase();
        const role = admins.includes(d.email.toLowerCase()) || admins.includes(identity) ? 'ADMIN' : 'CUSTOMER';
        const user = await prisma.user.create({ data: { email: d.email, username: d.username || d.email.split('@')[0], name: d.name?.trim() || d.email.split('@')[0], passwordHash: await bcrypt.hash(d.password, 12), role, acceptedTermsAt: new Date() } });
        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'dev-only-secret', { expiresIn: '7d' });
        res.status(201).json({ token, user: { id: user.id, email: user.email, role: user.role } });
    }
    catch (e) {
        next(e);
    }
});
router.post('/auth/login', async (req, res, next) => {
    try {
        const d = z.object({ email: z.string().email(), password: z.string() }).parse(req.body);
        const user = await prisma.user.findUnique({ where: { email: d.email } });
        if (!user || !await bcrypt.compare(d.password, user.passwordHash))
            return res.status(401).json({ message: 'Credenciales incorrectas' });
        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'dev-only-secret', { expiresIn: '7d' });
        res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
    }
    catch (e) {
        next(e);
    }
});
router.post('/auth/logout', (_req, res) => res.json({ ok: true }));
router.get('/auth/me', requireAuth, async (req: AuthRequest, res) => { const user = await prisma.user.findUnique({ where: { id: req.user!.id }, select: { id: true, email: true, username: true, name: true, role: true } }); res.json({ user }); });
router.put('/auth/me', requireAuth, async (req: AuthRequest, res, next) => {
    try {
        const d = z.object({
            name: z.string().trim().min(2).max(80),
            username: z.string().trim().min(3).max(30).regex(/^[a-zA-Z0-9_.-]+$/),
            email: z.string().trim().email(),
            currentPassword: z.string().optional(),
        }).parse(req.body);
        const currentUser = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
        const email = d.email.toLowerCase();
        if (email !== currentUser.email && (!d.currentPassword || !await bcrypt.compare(d.currentPassword, currentUser.passwordHash))) {
            return res.status(400).json({ message: 'Confirma el cambio de correo con tu contraseña actual.' });
        }
        const user = await prisma.user.update({
            where: { id: req.user!.id },
            data: { name: d.name, username: d.username, email },
            select: { id: true, email: true, username: true, name: true, role: true },
        });
        res.json({ user });
    }
    catch (e) {
        next(e);
    }
});
router.put('/auth/me/password', requireAuth, async (req: AuthRequest, res, next) => {
    try {
        const d = z.object({ currentPassword: z.string().min(1), newPassword: z.string().min(8) }).parse(req.body);
        const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
        if (!await bcrypt.compare(d.currentPassword, user.passwordHash))
            return res.status(400).json({ message: 'La contraseña actual no es correcta.' });
        await prisma.user.update({ where: { id: user.id }, data: { passwordHash: await bcrypt.hash(d.newPassword, 12) } });
        res.json({ message: 'Contraseña actualizada correctamente.' });
    }
    catch (e) {
        next(e);
    }
});
router.delete('/auth/me', requireAuth, async (req: AuthRequest, res, next) => {
    try {
        const d = z.object({ password: z.string().min(1) }).parse(req.body);
        const user = await prisma.user.findUniqueOrThrow({ where: { id: req.user!.id } });
        if (!await bcrypt.compare(d.password, user.passwordHash))
            return res.status(400).json({ message: 'La contraseña no es correcta.' });
        await prisma.$transaction(async (tx) => {
            await tx.supportTicket.deleteMany({ where: { userId: user.id } });
            await tx.favorite.deleteMany({ where: { userId: user.id } });
            await tx.order.deleteMany({ where: { userId: user.id } });
            await tx.user.delete({ where: { id: user.id } });
        });
        res.json({ message: 'Cuenta eliminada correctamente.' });
    }
    catch (e) {
        next(e);
    }
});
router.get('/products', async (req, res, next) => {
    try {
        const q = z.object({ category: z.string().optional(), subcategory: z.string().optional(), skinType: z.string().optional(), undertone: z.string().optional(), finish: z.string().optional(), vegan: z.coerce.boolean().optional(), crueltyFree: z.coerce.boolean().optional(), waterproof: z.coerce.boolean().optional() }).parse(req.query);
        const where: Prisma.ProductWhereInput = {
            ...(q.category ? { category: q.category as Category } : {}),
            ...(q.subcategory ? { subcategory: q.subcategory as Subcategory } : {}),
            ...(q.skinType ? { skinTypes: { has: q.skinType as SkinType } } : {}),
            ...(q.finish ? { finish: q.finish } : {}),
            ...(q.vegan ? { isVegan: true } : {}),
            ...(q.crueltyFree ? { isCrueltyFree: true } : {}),
            ...(q.waterproof ? { isWaterproof: true } : {}),
        };
        const products = await prisma.product.findMany({
            where,
            include: {
                variants: {
                    include: {
                        batches: {
                            where: { expirationDate: { gt: new Date() } },
                            select: { quantity: true },
                        },
                    },
                },
            },
        });
        res.json(products.map(p => ({ ...p, variants: p.variants.map(v => ({ ...v, stock: v.batches.reduce((s, b) => s + b.quantity, 0) })) })));
    }
    catch (e) {
        next(e);
    }
});
router.get('/products/:slug', async (req, res, next) => {
    try {
        const p = await prisma.product.findUnique({ where: { slug: req.params.slug }, include: { variants: { include: { batches: { where: { expirationDate: { gt: new Date() } }, select: { quantity: true } } } } } });
        if (!p)
            return res.status(404).json({ message: 'Producto no encontrado' });
        res.json({ ...p, variants: p.variants.map(v => ({ ...v, stock: v.batches.reduce((s, b) => s + b.quantity, 0) })) });
    }
    catch (e) {
        next(e);
    }
});
const stockSchema = z.object({ items: z.array(z.object({ variantId: z.string(), quantity: z.number().int().positive() })).min(1) });
router.post('/bundles/validate-stock', async (req, res, next) => {
    try {
        const { items } = stockSchema.parse(req.body);
        const results = await Promise.all(items.map(async (i) => { const batches = await prisma.inventoryBatch.findMany({ where: { variantId: i.variantId, expirationDate: { gt: new Date() }, quantity: { gt: 0 } } }); const stock = batches.reduce((s, b) => s + b.quantity, 0); return { ...i, stock, valid: stock >= i.quantity }; }));
        res.json({ valid: results.every(x => x.valid), items: results });
    }
    catch (e) {
        next(e);
    }
});
router.post('/payments/checkout', requireAuth, async (req: AuthRequest, res, next) => {
    try {
        const d = z.object({ items: z.array(z.object({ variantId: z.string(), quantity: z.number().int().positive() })).min(1), method: z.enum(['PSE', 'Nequi', 'Daviplata', 'Tarjeta', 'Simulación académica']), customerName: z.string().min(2), email: z.string().email(), shippingAddress: z.string().min(5), city: z.string().min(2) }).parse(req.body);
        const result = await prisma.$transaction(async (tx) => {
            let total = 0;
            const prepared = [] as Array<{
                variantId: string;
                quantity: number;
                price: number;
                productName: string;
            }>;
            for (const item of d.items) {
                const v = await tx.productVariant.findUnique({ where: { id: item.variantId }, include: { product: true } });
                if (!v)
                    throw Object.assign(new Error('SKU no encontrado'), { status: 404 });
                total += v.priceCop * item.quantity;
                prepared.push({ variantId: v.id, quantity: item.quantity, price: v.priceCop, productName: v.product.name });
            }
            const order = await tx.order.create({ data: { userId: req.user!.id, customerName: d.customerName, customerEmail: d.email, shippingAddress: d.shippingAddress, city: d.city, totalCop: total, status: 'PAID' } });
            for (const item of prepared) {
                const oi = await tx.orderItem.create({ data: { orderId: order.id, variantId: item.variantId, quantity: item.quantity, unitPriceCop: item.price } });
                await consumeFEFO(tx, item.variantId, item.quantity, oi.id);
            }
            await tx.payment.create({ data: { orderId: order.id, method: ({ PSE: 'PSE', Nequi: 'NEQUI', Daviplata: 'DAVIPLATA', Tarjeta: 'CARD_SIMULATED', 'Simulación académica': 'ACADEMIC_SIMULATION' } as const)[d.method], amountCop: total, status: 'CONFIRMED', referenceCode: `NB-${Date.now()}` } });
            return order;
        });
        res.status(201).json({ order: result });
    }
    catch (e) {
        next(e);
    }
});
router.get('/orders/my-orders', requireAuth, async (req: AuthRequest, res, next) => {
    try {
        res.json(await prisma.order.findMany({ where: { userId: req.user!.id }, include: { items: true, payment: true }, orderBy: { createdAt: 'desc' } }));
    }
    catch (e) {
        next(e);
    }
});
router.get('/support/faq', (_req, res) => res.json([{ question: '¿Cómo hago seguimiento?', answer: 'Consulta tu perfil y el historial de pedidos.' }, { question: '¿Qué pagos aceptan?', answer: 'PSE, Nequi, Daviplata, tarjeta o simulación académica.' }]));
router.post('/support/tickets', async (req, res, next) => {
    try {
        const d = z.object({ name: z.string().min(2), email: z.string().email(), category: z.string(), subject: z.string().min(2), message: z.string().min(5) }).parse(req.body);
        const ticket = await prisma.supportTicket.create({ data: { ...d, ticketCode: `TICKET-${Math.floor(100000 + Math.random() * 900000)}` } });
        res.status(201).json(ticket);
    }
    catch (e) {
        next(e);
    }
});
router.get('/support/tickets', requireAuth, async (req: AuthRequest, res, next) => {
    try {
        res.json(await prisma.supportTicket.findMany({ where: { userId: req.user!.id } }));
    }
    catch (e) {
        next(e);
    }
});
router.post('/contact', async (req, res, next) => {
    try {
        const d = z.object({ name: z.string(), email: z.string().email(), message: z.string().min(5) }).parse(req.body);
        res.status(201).json(await prisma.contactMessage.create({ data: d }));
    }
    catch (e) {
        next(e);
    }
});
router.get('/favorites', requireAuth, async (req: AuthRequest, res, next) => {
    try {
        const rows = await prisma.favorite.findMany({ where: { userId: req.user!.id }, include: { product: { include: { variants: { include: { batches: { where: { expirationDate: { gt: new Date() } }, select: { quantity: true } } } } } } } });
        res.json(rows.map(f => ({ ...f, product: { ...f.product, variants: f.product.variants.map(v => ({ ...v, stock: v.batches.reduce((sum, b) => sum + b.quantity, 0) })) } })));
    }
    catch (e) {
        next(e);
    }
});
router.post('/favorites/toggle', requireAuth, async (req: AuthRequest, res, next) => {
    try {
        const d = z.object({ productId: z.string() }).parse(req.body);
        const where = { userId_productId: { userId: req.user!.id, productId: d.productId } };
        const exists = await prisma.favorite.findUnique({ where });
        if (exists)
            await prisma.favorite.delete({ where });
        else
            await prisma.favorite.create({ data: { userId: req.user!.id, productId: d.productId } });
        res.json({ favorited: !exists });
    }
    catch (e) {
        next(e);
    }
});
const admin = Router();
admin.use(requireAuth, requireAdmin);
admin.get('/dashboard', async (_req, res, next) => {
    try {
        const [orders, skus, paid, top, bottom, allBatches] = await Promise.all([
            prisma.order.count({ where: { status: 'PAID' } }),
            prisma.productVariant.count(),
            prisma.order.aggregate({ where: { status: 'PAID' }, _sum: { totalCop: true } }),
            prisma.orderItem.groupBy({ by: ['variantId'], _sum: { quantity: true }, orderBy: { _sum: { quantity: 'desc' } }, take: 10 }),
            prisma.orderItem.groupBy({ by: ['variantId'], _sum: { quantity: true }, orderBy: { _sum: { quantity: 'asc' } }, take: 10 }),
            prisma.inventoryBatch.findMany({
                where: { expirationDate: { gt: new Date(), lt: new Date(Date.now() + 60 * 86400000) }, quantity: { gt: 0 } },
                include: { variant: true },
            }),
        ]);
        const ids = [...new Set([...top, ...bottom].map((item) => item.variantId))];
        const variants = await prisma.productVariant.findMany({ where: { id: { in: ids } }, include: { product: true } });
        const toProductRows = (rows: typeof top) => rows.map((item) => ({
            name: variants.find((variant) => variant.id === item.variantId)?.product.name || item.variantId,
            quantity: item._sum.quantity || 0,
        }));
        res.json({
            orders,
            salesCop: paid._sum.totalCop || 0,
            activeSkus: skus,
            topProducts: toProductRows(top),
            bottomProducts: toProductRows(bottom),
            expiringBatches: allBatches.map((batch) => ({
                id: batch.id,
                batchNumber: batch.batchNumber,
                expirationDate: batch.expirationDate.toISOString().slice(0, 10),
            })),
        });
    }
    catch (error) {
        next(error);
    }
});
admin.get('/products', async (_req, res) => res.json(await prisma.product.findMany({ include: { variants: true } })));
admin.get('/variants', async (_req, res) => res.json(await prisma.productVariant.findMany({ include: { product: true, batches: true } })));
admin.get('/batches', async (_req, res) => res.json(await prisma.inventoryBatch.findMany({ include: { variant: { include: { product: true } } }, orderBy: { expirationDate: 'asc' } })));
const normalizeProductSlug = (value: string) => value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

const productInput = z.object({
    slug: z.preprocess(
        (value) => typeof value === 'string' ? normalizeProductSlug(value) : value,
        z.string().min(2, 'El slug debe tener al menos 2 caracteres').max(100, 'El slug no puede superar 100 caracteres').regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, 'El slug solo admite letras minúsculas, números y guiones entre palabras')
    ), name: z.string().trim().min(2), brand: z.string().trim().min(2),
    category: z.enum(['MAKE_UP', 'HAIR', 'ACCESSORIES', 'SKIN_CARE']), subcategory: z.enum(['PREBASE','BASE','TINTA','CORRECTOR','POLVO','BRONCEADOR','CONTORNO','RUBOR','ILUMINADOR','SOMBRAS','PIGMENTOS','DELINEADOR','MASCARA','PESTANAS','PEGAMENTO','LAPIZ','POMADA','GEL','LABIAL','BRILLO','BALSAMO','FIJADOR','BRUMA']),
    description: z.string().min(5), usageInstructions: z.string().min(2), inciIngredients: z.array(z.string()),
    invimaCode: z.string(), skinTypes: z.array(z.enum(['GRASA','MIXTA','SECA'])), finish: z.string(), isVegan: z.boolean(),
    isCrueltyFree: z.boolean(), isWaterproof: z.boolean(), featured: z.boolean().optional()
});
admin.post('/products', async (req, res, next) => {
    try {
        const d = productInput.parse(req.body);
        res.status(201).json(await prisma.product.create({ data: d }));
    }
    catch (e) {
        next(e);
    }
});
admin.put('/products/:id', async (req, res, next) => {
    try {
        const d = productInput.partial().omit({ slug: true, category: true }).parse(req.body);
        res.json(await prisma.product.update({ where: { id: req.params.id }, data: d }));
    }
    catch (e) {
        next(e);
    }
});
admin.delete('/products/:id', async (req, res, next) => {
    try {
        await prisma.product.delete({ where: { id: req.params.id } });
        res.status(204).end();
    }
    catch (e) {
        next(e);
    }
});
admin.post('/variants', async (req, res, next) => {
    try {
        const d = z.object({ productId: z.string(), shadeSlug: z.string(), shadeName: z.string(), swatchHex: z.string(), undertone: z.enum(['CALIDO', 'FRIO', 'NEUTRO']), eanCode: z.string().optional(), priceCop: z.number().int().positive(), galleryUrls: z.array(z.string().url()) }).parse(req.body);
        res.status(201).json(await prisma.productVariant.create({ data: d }));
    }
    catch (e) {
        next(e);
    }
});
admin.put('/variants/:id', async (req, res, next) => {
    try {
        const d = z.object({ shadeSlug: z.string().min(1).optional(), shadeName: z.string().min(1).optional(), swatchHex: z.string().regex(/^#[0-9a-fA-F]{6}$/).optional(), undertone: z.enum(['CALIDO', 'FRIO', 'NEUTRO']).optional(), priceCop: z.number().int().positive().optional(), galleryUrls: z.array(z.string().url()).optional(), eanCode: z.string().optional() }).parse(req.body);
        res.json(await prisma.productVariant.update({ where: { id: req.params.id }, data: d }));
    }
    catch (e) {
        next(e);
    }
});
admin.delete('/variants/:id', async (req, res, next) => {
    try {
        await prisma.productVariant.delete({ where: { id: req.params.id } });
        res.status(204).end();
    }
    catch (e) {
        next(e);
    }
});
admin.post('/batches', async (req, res, next) => {
    try {
        const d = z.object({ variantId: z.string(), batchNumber: z.string(), expirationDate: z.coerce.date(), quantity: z.number().int().nonnegative() }).parse(req.body);
        res.status(201).json(await prisma.inventoryBatch.create({ data: d }));
    }
    catch (e) {
        next(e);
    }
});
admin.put('/batches/:id', async (req, res, next) => {
    try {
        const d = z.object({ batchNumber: z.string().min(1).optional(), expirationDate: z.coerce.date().optional(), quantity: z.number().int().nonnegative().optional() }).parse(req.body);
        res.json(await prisma.inventoryBatch.update({ where: { id: req.params.id }, data: d }));
    }
    catch (e) {
        next(e);
    }
});
admin.delete('/batches/:id', async (req, res, next) => {
    try {
        await prisma.inventoryBatch.delete({ where: { id: req.params.id } });
        res.status(204).end();
    }
    catch (e) {
        next(e);
    }
});
router.use('/admin', admin);
export default router;

