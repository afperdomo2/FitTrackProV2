# Edge Functions

Las edge functions están en `supabase/functions/<name>/index.ts`. Cuando se crea, modifica o elimina una, **hay que sincronizarla manualmente con Supabase** — no hay despliegue automático ni en desarrollo ni en producción.

## Flujo de trabajo

```
supabase/functions/
├── create-trainer/     ← código fuente local
├── create-client/      ← código fuente local
    └── index.ts
           │
           ▼
    Sincronizar con Supabase
    (MCP, Dashboard o CLI)
```

## Cuándo sincronizar

| Acción                        | ¿Qué hacer?                    |
| ----------------------------- | ------------------------------ |
| Crear una nueva edge function | Deployarla a Supabase          |
| Modificar el código existente | Redeployar la función          |
| Eliminar una edge function    | Eliminarla del Dashboard o CLI |

## Cómo sincronizar

### En desarrollo (recomendado: MCP)

Usar la herramienta `supabase2_deploy_edge_function` del MCP de Supabase:

1. Leer el archivo `supabase/functions/<name>/index.ts`
2. Llamar a `supabase2_deploy_edge_function` con el nombre y el contenido del archivo

### Alternativas

- **Dashboard**: Supabase → Edge Functions → seleccionar función → editar/pegar código
- **CLI**: `supabase functions deploy <name>` (requiere Docker y versión correcta del CLI)

## Secrets

Cada función puede necesitar variables de entorno (secrets) configuradas en Supabase:

| Función          | Secret requerido           |
| ---------------- | -------------------------- |
| `create-trainer` | `TRAINER_DEFAULT_PASSWORD` |
| `create-client`  | `CLIENT_DEFAULT_PASSWORD`  |

Configurarlos en: Supabase Dashboard → Edge Functions → Secrets (⚙️) → Add secret.

## Consideraciones

- **Desarrollo**: se puede deployar las veces que sea necesario, Sobrescribe la versión anterior
- **Producción**: el mismo mecanismo. No hay un entorno separado para edge functions en Supabase a menos que uses分支 (branching) del proyecto
- **Versiones**: cada deploy crea una nueva versión. Se puede volver a una anterior desde el Dashboard si es necesario
- **El código local es la fuente de verdad**: siempre mantener `supabase/functions/<name>/index.ts` actualizado antes de sincronizar
