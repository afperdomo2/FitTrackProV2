# 🏋️ FitTrackPro

Monorepo para seguimiento de fitness con **Next.js 16** y **React Native (Expo SDK 56)**.

## 📦 Stack

| Capa            | Tecnología                       |
| --------------- | -------------------------------- |
| Orquestador     | Turborepo 2.9                    |
| Package manager | pnpm                             |
| Web             | Next.js 16 + React 19 + Tailwind |
| Mobile          | Expo SDK 56 + RN 0.85            |

## 📁 Estructura

```
FitTrackPro/
├── apps/
│   ├── web/          Next.js App Router + Tailwind
│   └── mobile/       Expo + React Native
├── packages/         Shared code (próximamente)
├── turbo.json        Pipeline de build
├── pnpm-workspace.yaml
└── package.json
```

## ⚡ Scripts

### 🌐 Web (Next.js)

```bash
pnpm dev:web          # Next.js (Turbopack)
pnpm build:web        # next build
pnpm deploy:web       # next build (producción)
```

### 📱 Mobile (Expo)

```bash
pnpm dev:mobile       # Expo dev server
pnpm build:mobile     # expo build (native)
pnpm deploy:mobile    # expo export --platform web

# Nativo (dentro de apps/mobile/)
cd apps/mobile && npx expo start --ios
cd apps/mobile && npx expo start --android
```

### 🔧 Global (Turborepo)

```bash
pnpm dev              # todos los proyectos en paralelo
pnpm build            # todos los builds
pnpm lint             # lint de todos los proyectos
pnpm clean            # limpia artefactos
pnpm format           # Prettier (ts, tsx, js, json, md)
```

## 🚀 Primeros pasos

```bash
pnpm install                # instala dependencias
pnpm dev:web                # arranca frontend
```

**Requisitos**: Node ≥ 22, pnpm

## ☁️ Supabase Edge Functions

Las edge functions se usan para crear usuarios (auth + profile + registro específico) en una sola transacción atómica.

| Función          | Creador | Rol destino | Variable de contraseña     |
| ---------------- | ------- | ----------- | -------------------------- |
| `create-trainer` | Admin   | `trainer`   | `TRAINER_DEFAULT_PASSWORD` |
| `create-client`  | Trainer | `client`    | `CLIENT_DEFAULT_PASSWORD`  |

### Despliegue

Hay dos formas de crear una edge function en Supabase:

**1. Via MCP (recomendado)** — usando la herramienta `supabase2_deploy_edge_function` del MCP de Supabase. Sube el archivo `index.ts` directamente.

**2. Copiando el código en el Dashboard** — ir a Supabase → Edge Functions → Create, pegar el contenido de `supabase/functions/<name>/index.ts` y guardar.

### Variables de entorno (secrets)

Las edge functions requieren dos secrets configurados manualmente en Supabase:

| Variable                   | Dónde configurarlo                            |
| -------------------------- | --------------------------------------------- |
| `TRAINER_DEFAULT_PASSWORD` | Supabase Dashboard → Edge Functions → Secrets |
| `CLIENT_DEFAULT_PASSWORD`  | Supabase Dashboard → Edge Functions → Secrets |

Ambos están documentados en `.env.example` (raíz del proyecto). No hay valores por defecto — hay que crearlos manualmente con una contraseña segura.

### Consumo desde el frontend

Las funciones se invocan desde la web vía `supabase.functions.invoke('create-client', { body: {...} })`. La autenticación se maneja automáticamente con el JWT del usuario logueado.

> ⚠️ No hay despliegue automático. Cada vez que se modifique una edge function hay que subirla nuevamente ya sea por MCP, Dashboard o CLI. Ver [`docs/supabase/edge-functions.md`](docs/supabase/edge-functions.md) para el flujo detallado.

## ✅ Pre-commit hooks

Al hacer `git commit`, Lefthook ejecuta automáticamente:

1. **Lint** (`pnpm lint`) — ESLint en todo el monorepo
2. **Type-check** (`pnpm --filter web type-check`) — `tsc --noEmit` en web

Si alguna validación falla, el commit se cancela.
