# Architecture

## Pipeline

```
TypeScript DSL → SceneSpec JSON → Rust Renderer → ffmpeg → video
     (Bun)                            (resvg)
```

## Components

### 1. TypeScript DSL (`packages/svideo`)

Authoring layer:
- **Node constructors:** `rect()`, `circle()`, `path()`, `text()`, `svg()`, `group()`
- **Animation:** `kf()` for keyframes, `expr` for expressions
- **Helpers:** `stagger()`, `timeline()`, `fadeIn()`, etc.
- **Compiler:** Converts DSL to SceneSpec JSON

### 2. SceneSpec JSON

Intermediate format consumed by Rust:

```json
{
  "width": 1920, "height": 1080, "duration": 5,
  "nodes": [
    {
      "type": "rect",
      "transform": { "x": { "kind": "Keyframe", ... } },
      "props": { "fill": { "kind": "Const", "value": "#ff0000" } }
    }
  ]
}
```

### 3. Rust Renderer (`crates/svideo-core`)

- **Expression evaluator:** AST evaluation with all math/easing functions
- **SVG generator:** Evaluates properties at time `t`, builds SVG
- **Rasterizer:** resvg converts SVG to RGBA pixels
- **Pipeline:** Parallel rendering with ordering buffer

### 4. ffmpeg

Spawned as child process, receives raw RGBA frames via stdin pipe.

## Data Flow

```
hello.sv.ts
    ↓ [Bun import + evaluate]
Composition object
    ↓ [compile()]
SceneSpec JSON
    ↓ [stdin to svideo-core]
Rust renderer (parallel)
    ↓ [ordered RGBA frames]
ffmpeg (pipe)
    ↓
output.mp4
```

## Determinism

Same input + same seed = byte-identical output:
- Expressions only access EvalContext (no external state)
- Seeded PRNG for `rand()`
- Fixed-point time: frame N → `t = N / fps`
- Parallel rendering preserves frame order

## Performance

- **Parallel rendering:** Frames rendered across all CPU cores
- **No temp files:** Direct pipe to ffmpeg
- **Asset caching:** SVGs loaded once
- **Throughput:** 50-200+ fps depending on scene complexity

## Extension Points

**Custom nodes:**
1. Add constructor in `packages/svideo/src/dsl.ts`
2. Add rendering in `crates/svideo-core/src/svg.rs`

**Custom easing:**
1. Add builder in `packages/svideo/src/dsl.ts`
2. Add implementation in `crates/svideo-core/src/eval.rs`
