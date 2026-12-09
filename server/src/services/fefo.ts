import { Prisma, PrismaClient } from '@prisma/client';
type Tx = Prisma.TransactionClient;
export async function consumeFEFO(tx: Tx, variantId: string, quantity: number, orderItemId: string) {
    const now = new Date();
    // Row locks prevent two concurrent checkouts from allocating the same units.
    const batches = await tx.$queryRaw<Array<{
        id: string;
        quantity: number;
    }>>(Prisma.sql `
   SELECT id, quantity FROM "InventoryBatch"
   WHERE "variantId"=${variantId} AND quantity > 0 AND "expirationDate" > ${now}
   ORDER BY "expirationDate" ASC, "createdAt" ASC
   FOR UPDATE
 `);
    const available = batches.reduce((sum, b) => sum + b.quantity, 0);
    if (available < quantity)
        throw Object.assign(new Error(`Stock insuficiente para SKU ${variantId}`), { status: 409 });
    let remaining = quantity;
    for (const batch of batches) {
        if (!remaining)
            break;
        const take = Math.min(batch.quantity, remaining);
        await tx.inventoryBatch.update({ where: { id: batch.id }, data: { quantity: { decrement: take } } });
        await tx.batchMovement.create({ data: { orderItemId, batchId: batch.id, quantityDeducted: take } });
        remaining -= take;
    }
}

