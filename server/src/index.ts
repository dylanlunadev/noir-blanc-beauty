import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import routes from './routes.js';
const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'noir-blanc-api' }));
app.use('/api', routes);
app.use((err: any, req: any, res: any, next: any) => {
    console.error('========== ERROR BACKEND ==========');
    console.error('Ruta:', req.method, req.originalUrl);
    console.error('Mensaje:', err.message);
    console.error('Stack:', err.stack);
    console.error('===================================');

    res.status(500).json({
        message: 'Ha ocurrido un error interno al procesar la solicitud. Inténtalo más tarde.'
    });
});
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[API error]', { name: err?.name, message: err?.message, code: err?.code, status: err?.status, meta: err?.meta });
    if (err?.name === 'ZodError') {
        const issues = (err.issues || []).map((issue: any) => ({
            path: issue.path || [],
            message: issue.message || 'Valor no válido',
        }));
        return res.status(400).json({
            message: 'Revisa los datos del formulario.',
            issues,
        });
    }
    if (err?.code === 'P2002') {
        const fields = Array.isArray(err.meta?.target) ? err.meta.target.join(', ') : '';
        const message = fields.includes('email')
            ? 'Ya existe una cuenta registrada con ese correo electrónico. Inicia sesión o utiliza otro correo.'
            : fields.includes('username')
                ? 'Ese nombre de usuario ya está en uso. Elige otro.'
                : 'Ya existe un registro con esos datos. Comprueba la información e inténtalo de nuevo.';
        return res.status(409).json({ message, field: fields || undefined });
    }
    if (err?.code === 'P2021' || err?.code === 'P2022') {
        return res.status(503).json({ message: 'La base de datos aún no está preparada. Ejecuta las migraciones de Prisma y vuelve a intentarlo.' });
    }
    if (err?.code?.startsWith?.('P')) {
        return res.status(400).json({ message: 'No se pudo guardar la información. Comprueba los datos e inténtalo de nuevo.' });
    }
    const status = Number(err?.status || err?.statusCode) || 500;
    return res.status(status).json({
        message: status >= 500
            ? 'Ha ocurrido un error interno al procesar la solicitud. Inténtalo más tarde.'
            : (err?.message || 'No se pudo completar la solicitud.'),
    });
});
const port = Number(process.env.PORT || 4000);
if (process.env.VERCEL !== '1')
    app.listen(port, () => console.log(`NOIR API listening on ${port}`));
export default app;

