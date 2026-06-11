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

## ✅ Pre-commit hooks

Al hacer `git commit`, Lefthook ejecuta automáticamente:

1. **Lint** (`pnpm lint`) — ESLint en todo el monorepo
2. **Type-check** (`pnpm --filter web type-check`) — `tsc --noEmit` en web

Si alguna validación falla, el commit se cancela.
