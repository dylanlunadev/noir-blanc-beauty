import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
declare const process: { env: Record<string, string | undefined> };
const prisma = new PrismaClient();
/**
 * El seed es deliberadamente mínimo: no crea productos, variantes ni lotes.
 * El catálogo se construye desde el CRUD del panel de administración.
 */
async function main() {
    if (process.env.SEED_RESET_CATALOG === 'true') {
        const orderItems = await prisma.orderItem.count();
        if (orderItems > 0) {
            throw new Error('No se puede vaciar el catálogo: existen líneas de pedido asociadas a variantes.');
        }
        await prisma.favorite.deleteMany();
        await prisma.product.deleteMany();
        console.log('Catálogo anterior eliminado para iniciar el CRUD desde cero.');
    }
    const email = (process.env.ADMIN_SPECIAL_EMAILS || 'admin@noirblanc.admin')
        .split(',')[0]
        .trim()
        .toLowerCase();
    const username = process.env.ADMIN_USERNAME || 'noir-admin';
    const name = process.env.ADMIN_NAME || 'N&B Admin';
    const initialPassword = process.env.ADMIN_INITIAL_PASSWORD || 'ChangeMe123!';
    await prisma.user.upsert({
        where: { email },
        update: { role: 'ADMIN' },
        create: {
            email,
            username,
            name,
            passwordHash: await bcrypt.hash(initialPassword, 12),
            role: 'ADMIN',
            acceptedTermsAt: new Date(),
        },
    });
    console.log(`Seed mínimo completado. Administrador: ${email}`);
    if (!process.env.ADMIN_INITIAL_PASSWORD) {
        console.warn('Usa ADMIN_INITIAL_PASSWORD en .env para definir una contraseña propia antes de producción.');
    }
}
main()
    .catch((error) => {
    console.error('Error ejecutando seed:', error);
    throw error;
})
    .finally(async () => {
    await prisma.$disconnect();
});

