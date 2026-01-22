#!/usr/bin/env bun
// ============================================================================
// svideo CLI - Main entry point
// ============================================================================

import { parseArgs } from 'util';
import { resolve, dirname, basename } from 'path';
import { compileFile, serializeSpec, type SceneSpec, type RenderSettings } from '@svideo/core';

const VERSION = '0.1.0';

// Colors for terminal output
const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function log(message: string): void {
  console.log(message);
}

function logError(message: string): void {
  console.error(`${colors.red}Error:${colors.reset} ${message}`);
}

function logSuccess(message: string): void {
  console.log(`${colors.green}✓${colors.reset} ${message}`);
}

function logInfo(message: string): void {
  console.log(`${colors.blue}ℹ${colors.reset} ${message}`);
}

function logWarning(message: string): void {
  console.log(`${colors.yellow}⚠${colors.reset} ${message}`);
}

// ============================================================================
// Help text
// ============================================================================

const HELP = `
${colors.bold}svideo${colors.reset} - Video as SVG

${colors.bold}USAGE:${colors.reset}
  svideo <command> [options] [file]

${colors.bold}COMMANDS:${colors.reset}
  dev <file>        Start development preview server
  render <file>     Render composition to video
  stitch <files...> Stitch multiple scenes into one video
  frames <file>     Output raw frames to stdout
  pngs <file>       Export frames as PNG sequence
  compile <file>    Output compiled SceneSpec JSON
  inspect <file>    Inspect composition at a specific time
  doctor            Check system dependencies

${colors.bold}EXAMPLES:${colors.reset}
  svideo dev examples/ad.sv.ts
  svideo render examples/ad.sv.ts --fps 60 --out out.mp4
  svideo stitch scene1.sv.ts scene2.sv.ts scene3.sv.ts --out final.mp4
  svideo stitch scenes/*.sv.ts --out final.mp4 --transition fade --transition-duration 0.5
  svideo frames examples/ad.sv.ts --fps 60 --format rgba | ffmpeg ...
  svideo compile examples/ad.sv.ts > scene.json
  svideo inspect examples/ad.sv.ts --t 2.5

${colors.bold}OPTIONS:${colors.reset}
  -h, --help        Show this help message
  -v, --version     Show version number
  --fps <n>         Frames per second (default: 60)
  --out <file>      Output file path
  --format <fmt>    Output format: rgba, png (for frames)
  --preset <name>   Encoding preset: h264, h264_hw, prores, webm
  --crf <n>         Quality (0-51, lower is better, default: 18)
  --audio <file>    Audio file to mux
  --start <s>       Start time in seconds
  --end <s>         End time in seconds
  --width <n>       Override width
  --height <n>      Override height
  -t <s>            Time for inspect command
`;

// ============================================================================
// Command implementations
// ============================================================================

async function cmdCompile(file: string): Promise<void> {
  console.error(`${colors.blue}ℹ${colors.reset} Compiling ${file}...`);
  
  try {
    const result = await compileFile(file);
    
    if (result.errors.length > 0) {
      for (const error of result.errors) {
        logError(error.message);
      }
      process.exit(1);
    }
    
    for (const warning of result.warnings) {
      logWarning(warning);
    }
    
    console.log(serializeSpec(result.spec));
    console.error(`${colors.green}✓${colors.reset} Compilation complete`);
  } catch (e) {
    logError((e as Error).message);
    process.exit(1);
  }
}

async function cmdInspect(file: string, time: number): Promise<void> {
  logInfo(`Inspecting ${file} at t=${time}s...`);
  
  try {
    const result = await compileFile(file);
    
    if (result.errors.length > 0) {
      for (const error of result.errors) {
        logError(error.message);
      }
      process.exit(1);
    }
    
    // For now, just show the spec with time context
    console.log(JSON.stringify({
      time,
      width: result.spec.width,
      height: result.spec.height,
      duration: result.spec.duration,
      nodeCount: result.spec.nodes.length,
      nodes: result.spec.nodes.map(n => ({
        id: n.id,
        type: n.type,
        hasAnimatedProps: Object.values(n.transform).some(p => p.kind !== 'Const') ||
                         Object.values(n.props).some(p => p.kind !== 'Const'),
      })),
    }, null, 2));
  } catch (e) {
    logError((e as Error).message);
    process.exit(1);
  }
}

async function cmdDoctor(): Promise<void> {
  log(`${colors.bold}svideo doctor${colors.reset}\n`);
  
  // Check Bun
  log('Checking dependencies...\n');
  
  const checks: { name: string; check: () => Promise<boolean>; required: boolean }[] = [
    {
      name: 'Bun runtime',
      check: async () => {
        return typeof Bun !== 'undefined';
      },
      required: true,
    },
    {
      name: 'ffmpeg',
      check: async () => {
        try {
          const proc = Bun.spawn(['ffmpeg', '-version'], { stdout: 'pipe', stderr: 'pipe' });
          await proc.exited;
          return proc.exitCode === 0;
        } catch {
          return false;
        }
      },
      required: true,
    },
    {
      name: 'svideo-core (Rust renderer)',
      check: async () => {
        try {
          const corePath = resolve(import.meta.dir, '../../../target/release/svideo-core');
          const file = Bun.file(corePath);
          return await file.exists();
        } catch {
          return false;
        }
      },
      required: true,
    },
  ];
  
  let allPassed = true;
  
  for (const { name, check, required } of checks) {
    const passed = await check();
    const status = passed
      ? `${colors.green}✓${colors.reset}`
      : required
        ? `${colors.red}✗${colors.reset}`
        : `${colors.yellow}○${colors.reset}`;
    
    log(`  ${status} ${name}`);
    
    if (!passed && required) {
      allPassed = false;
    }
  }
  
  log('');
  
  if (allPassed) {
    logSuccess('All checks passed!');
  } else {
    logError('Some required dependencies are missing.');
    log('\nTo build the Rust renderer:');
    log('  cargo build --release');
    log('\nTo install ffmpeg:');
    log('  macOS: brew install ffmpeg');
    log('  Linux: apt install ffmpeg');
    process.exit(1);
  }
}

async function cmdRender(
  file: string,
  options: {
    fps: number;
    out: string;
    preset: string;
    crf: number;
    audio?: string;
    start?: number;
    end?: number;
    width?: number;
    height?: number;
  }
): Promise<void> {
  logInfo(`Rendering ${file}...`);
  
  try {
    // Compile the composition
    const result = await compileFile(file);
    
    if (result.errors.length > 0) {
      for (const error of result.errors) {
        logError(error.message);
      }
      process.exit(1);
    }
    
    const spec = result.spec;
    const width = options.width ?? spec.width;
    const height = options.height ?? spec.height;
    const startTime = options.start ?? 0;
    const endTime = options.end ?? spec.duration;
    const totalFrames = Math.ceil((endTime - startTime) * options.fps);
    
    logInfo(`Resolution: ${width}x${height}`);
    logInfo(`Duration: ${endTime - startTime}s (${totalFrames} frames at ${options.fps}fps)`);
    logInfo(`Output: ${options.out}`);
    
    // Find the Rust core binary
    const corePath = resolve(import.meta.dir, '../../../target/release/svideo-core');
    const coreFile = Bun.file(corePath);
    
    if (!(await coreFile.exists())) {
      logError('svideo-core not found. Run: cargo build --release');
      process.exit(1);
    }
    
    // Determine ffmpeg settings based on preset
    const ffmpegArgs = buildFfmpegArgs(options, width, height);
    
    // Spawn ffmpeg process
    const ffmpeg = Bun.spawn(['ffmpeg', ...ffmpegArgs, options.out], {
      stdin: 'pipe',
      stdout: 'inherit',
      stderr: 'inherit',
    });
    
    // Spawn the Rust renderer with all options
    const rendererArgs = [corePath, 'render', '--fps', String(options.fps)];
    if (startTime > 0) {
      rendererArgs.push('--start', String(startTime));
    }
    if (options.end !== undefined) {
      rendererArgs.push('--end', String(endTime));
    }
    if (options.width) {
      rendererArgs.push('--width', String(width));
    }
    if (options.height) {
      rendererArgs.push('--height', String(height));
    }
    
    const renderer = Bun.spawn(rendererArgs, {
      stdin: 'pipe',
      stdout: 'pipe',
      stderr: 'inherit',
    });
    
    // Send the spec to the renderer using Bun's FileSink API
    const specJson = serializeSpec(spec);
    renderer.stdin.write(new TextEncoder().encode(specJson));
    renderer.stdin.end();
    
    // Pipe renderer output to ffmpeg using Bun's FileSink API
    let framesRendered = 0;
    const startMs = performance.now();
    
    // Read from renderer stdout and write to ffmpeg stdin
    for await (const chunk of renderer.stdout) {
      ffmpeg.stdin.write(chunk);
      framesRendered++;
      
      // Progress update every 10 frames
      if (framesRendered % 10 === 0) {
        const elapsed = (performance.now() - startMs) / 1000;
        const fps = framesRendered / elapsed;
        const progress = (framesRendered / totalFrames * 100).toFixed(1);
        process.stdout.write(`\r  Rendering: ${progress}% (${fps.toFixed(1)} fps)  `);
      }
    }
    
    ffmpeg.stdin.end();
    
    // Wait for processes to complete
    await renderer.exited;
    await ffmpeg.exited;
    
    const totalTime = ((performance.now() - startMs) / 1000).toFixed(2);
    log('');
    logSuccess(`Rendered ${framesRendered} frames in ${totalTime}s`);
    logSuccess(`Output: ${options.out}`);
    
  } catch (e) {
    logError((e as Error).message);
    process.exit(1);
  }
}

function buildFfmpegArgs(
  options: { fps: number; preset: string; crf: number; audio?: string },
  width: number,
  height: number
): string[] {
  const args: string[] = [
    '-y', // Overwrite output
    '-f', 'rawvideo',
    '-pix_fmt', 'rgba',
    '-s', `${width}x${height}`,
    '-r', String(options.fps),
    '-i', '-', // stdin
  ];
  
  // Add audio if provided
  if (options.audio) {
    args.push('-i', options.audio, '-c:a', 'aac', '-b:a', '192k');
  }
  
  // Encoding settings based on preset
  switch (options.preset) {
    case 'h264_hw':
      // Hardware encoding on macOS
      args.push(
        '-c:v', 'h264_videotoolbox',
        '-b:v', '8M',
        '-pix_fmt', 'yuv420p',
      );
      break;
      
    case 'prores':
      args.push(
        '-c:v', 'prores_ks',
        '-profile:v', '3', // HQ
        '-pix_fmt', 'yuva444p10le',
      );
      break;
      
    case 'webm':
      args.push(
        '-c:v', 'libvpx-vp9',
        '-crf', String(options.crf + 10), // VP9 CRF is different
        '-b:v', '0',
        '-pix_fmt', 'yuv420p',
      );
      break;
      
    case 'h264':
    default:
      args.push(
        '-c:v', 'libx264',
        '-crf', String(options.crf),
        '-preset', 'medium',
        '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart',
      );
      break;
  }
  
  return args;
}

async function cmdFrames(
  file: string,
  options: {
    fps: number;
    format: 'rgba' | 'png';
    start?: number;
    end?: number;
  }
): Promise<void> {
  // Compile the composition
  const result = await compileFile(file);
  
  if (result.errors.length > 0) {
    for (const error of result.errors) {
      console.error(error.message);
    }
    process.exit(1);
  }
  
  // Find the Rust core binary
  const corePath = resolve(import.meta.dir, '../../../target/release/svideo-core');
  
  // Spawn the Rust renderer
  const renderer = Bun.spawn([
    corePath,
    'frames',
    '--fps', String(options.fps),
    '--format', options.format,
  ], {
    stdin: 'pipe',
    stdout: 'inherit', // Output directly to stdout
    stderr: 'inherit',
  });
  
  // Send the spec to the renderer
  const specJson = serializeSpec(result.spec);
  const writer = renderer.stdin.getWriter();
  await writer.write(new TextEncoder().encode(specJson));
  await writer.close();
  
  await renderer.exited;
  
  if (renderer.exitCode !== 0) {
    process.exit(renderer.exitCode ?? 1);
  }
}

async function cmdPngs(
  file: string,
  options: {
    fps: number;
    outDir: string;
    start?: number;
    end?: number;
  }
): Promise<void> {
  logInfo(`Exporting PNG sequence from ${file}...`);
  
  // Compile the composition
  const result = await compileFile(file);
  
  if (result.errors.length > 0) {
    for (const error of result.errors) {
      logError(error.message);
    }
    process.exit(1);
  }
  
  // Find the Rust core binary
  const corePath = resolve(import.meta.dir, '../../../target/release/svideo-core');
  
  // Spawn the Rust renderer
  const renderer = Bun.spawn([
    corePath,
    'pngs',
    '--fps', String(options.fps),
    '--out-dir', options.outDir,
  ], {
    stdin: 'pipe',
    stdout: 'inherit',
    stderr: 'inherit',
  });
  
  // Send the spec to the renderer
  const specJson = serializeSpec(result.spec);
  const writer = renderer.stdin.getWriter();
  await writer.write(new TextEncoder().encode(specJson));
  await writer.close();
  
  await renderer.exited;
  
  if (renderer.exitCode === 0) {
    logSuccess(`PNG sequence exported to ${options.outDir}`);
  } else {
    process.exit(renderer.exitCode ?? 1);
  }
}

async function cmdDev(file: string, port: number): Promise<void> {
  logInfo(`Starting development server for ${file}...`);
  
  // Import the dev server dynamically
  const { startDevServer } = await import('@svideo/dev');
  await startDevServer(file, { port });
}

async function cmdStitch(
  files: string[],
  options: {
    fps: number;
    out: string;
    preset: string;
    crf: number;
    audio?: string;
    transition?: 'none' | 'fade' | 'crossfade';
    transitionDuration: number;
    width?: number;
    height?: number;
  }
): Promise<void> {
  logInfo(`Stitching ${files.length} scenes...`);
  
  // Expand glob patterns
  const expandedFiles: string[] = [];
  for (const pattern of files) {
    if (pattern.includes('*')) {
      const glob = new Bun.Glob(pattern);
      const matches = await Array.fromAsync(glob.scan({ cwd: process.cwd() }));
      // Sort matches alphabetically for predictable order
      matches.sort();
      expandedFiles.push(...matches.map(m => resolve(process.cwd(), m)));
    } else {
      expandedFiles.push(resolve(process.cwd(), pattern));
    }
  }
  
  if (expandedFiles.length === 0) {
    logError('No scene files found');
    process.exit(1);
  }
  
  logInfo(`Found ${expandedFiles.length} scene(s):`);
  for (const f of expandedFiles) {
    log(`  - ${basename(f)}`);
  }
  
  // Compile all scenes
  const scenes: { file: string; spec: SceneSpec }[] = [];
  for (const file of expandedFiles) {
    logInfo(`Compiling ${basename(file)}...`);
    const result = await compileFile(file);
    
    if (result.errors.length > 0) {
      for (const error of result.errors) {
        logError(`${basename(file)}: ${error.message}`);
      }
      process.exit(1);
    }
    
    scenes.push({ file, spec: result.spec });
  }
  
  // Determine output resolution (use first scene or override)
  const width = options.width ?? scenes[0].spec.width;
  const height = options.height ?? scenes[0].spec.height;
  
  // Validate all scenes have compatible dimensions (or will be scaled)
  for (const scene of scenes) {
    if (scene.spec.width !== width || scene.spec.height !== height) {
      logWarning(`${basename(scene.file)} has different resolution (${scene.spec.width}x${scene.spec.height}), will be scaled to ${width}x${height}`);
    }
  }
  
  // Calculate total duration
  const transitionDur = options.transition !== 'none' ? options.transitionDuration : 0;
  let totalDuration = 0;
  for (let i = 0; i < scenes.length; i++) {
    totalDuration += scenes[i].spec.duration;
    // Subtract overlap for transitions (except after last scene)
    if (i < scenes.length - 1 && transitionDur > 0) {
      totalDuration -= transitionDur;
    }
  }
  
  const totalFrames = Math.ceil(totalDuration * options.fps);
  
  logInfo(`Resolution: ${width}x${height}`);
  logInfo(`Total duration: ${totalDuration.toFixed(2)}s (${totalFrames} frames at ${options.fps}fps)`);
  logInfo(`Output: ${options.out}`);
  
  // Find the Rust core binary
  const corePath = resolve(import.meta.dir, '../../../target/release/svideo-core');
  const coreFile = Bun.file(corePath);
  
  if (!(await coreFile.exists())) {
    logError('svideo-core not found. Run: cargo build --release');
    process.exit(1);
  }
  
  // Determine ffmpeg settings
  const ffmpegArgs = buildFfmpegArgs(options, width, height);
  
  // Spawn ffmpeg process
  const ffmpeg = Bun.spawn(['ffmpeg', ...ffmpegArgs, options.out], {
    stdin: 'pipe',
    stdout: 'inherit',
    stderr: 'inherit',
  });
  
  const startMs = performance.now();
  let framesRendered = 0;
  let currentSceneIdx = 0;
  let sceneStartTime = 0; // When current scene started in global timeline
  
  // Build scene timeline
  interface SceneSegment {
    scene: typeof scenes[0];
    globalStart: number;
    globalEnd: number;
  }
  
  const timeline: SceneSegment[] = [];
  let t = 0;
  for (let i = 0; i < scenes.length; i++) {
    const scene = scenes[i];
    const end = t + scene.spec.duration;
    timeline.push({
      scene,
      globalStart: t,
      globalEnd: end,
    });
    // Next scene starts with overlap for transitions
    t = end - (i < scenes.length - 1 ? transitionDur : 0);
  }
  
  // Render each scene and pipe frames
  for (let sceneIdx = 0; sceneIdx < scenes.length; sceneIdx++) {
    const segment = timeline[sceneIdx];
    const scene = segment.scene;
    const isLastScene = sceneIdx === scenes.length - 1;
    
    // Calculate frame range for this scene
    const sceneEndTime = isLastScene ? scene.spec.duration : scene.spec.duration - transitionDur;
    
    logInfo(`Rendering scene ${sceneIdx + 1}/${scenes.length}: ${basename(scene.file)}`);
    
    // Spawn renderer for this scene
    const rendererArgs = [
      corePath, 'render',
      '--fps', String(options.fps),
      '--end', String(sceneEndTime),
    ];
    if (width !== scene.spec.width) {
      rendererArgs.push('--width', String(width));
    }
    if (height !== scene.spec.height) {
      rendererArgs.push('--height', String(height));
    }
    
    const renderer = Bun.spawn(rendererArgs, {
      stdin: 'pipe',
      stdout: 'pipe',
      stderr: 'inherit',
    });
    
    // Send spec
    renderer.stdin.write(new TextEncoder().encode(serializeSpec(scene.spec)));
    renderer.stdin.end();
    
    // Pipe frames to ffmpeg
    for await (const chunk of renderer.stdout) {
      ffmpeg.stdin.write(chunk);
      framesRendered++;
      
      if (framesRendered % 30 === 0) {
        const elapsed = (performance.now() - startMs) / 1000;
        const fps = framesRendered / elapsed;
        const progress = (framesRendered / totalFrames * 100).toFixed(1);
        process.stdout.write(`\r  Progress: ${progress}% (${fps.toFixed(1)} fps)  `);
      }
    }
    
    await renderer.exited;
    
    // Handle transitions (crossfade) - for now we do simple cuts
    // Full crossfade would require rendering both scenes and blending
    if (options.transition === 'fade' && !isLastScene) {
      // Render fade-out frames from current scene end
      // This is a simplified version - just continue with next scene
    }
  }
  
  ffmpeg.stdin.end();
  
  await ffmpeg.exited;
  
  const totalTime = ((performance.now() - startMs) / 1000).toFixed(2);
  log('');
  logSuccess(`Stitched ${scenes.length} scenes (${framesRendered} frames) in ${totalTime}s`);
  logSuccess(`Output: ${options.out}`);
}

// ============================================================================
// Main
// ============================================================================

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  
  if (args.length === 0 || args[0] === '-h' || args[0] === '--help') {
    log(HELP);
    process.exit(0);
  }
  
  if (args[0] === '-v' || args[0] === '--version') {
    log(`svideo ${VERSION}`);
    process.exit(0);
  }
  
  const command = args[0];
  const restArgs = args.slice(1);
  
  try {
    switch (command) {
      case 'compile': {
        const file = restArgs[0];
        if (!file) {
          logError('Missing file argument');
          process.exit(1);
        }
        await cmdCompile(file);
        break;
      }
      
      case 'inspect': {
        const { values, positionals } = parseArgs({
          args: restArgs,
          options: {
            t: { type: 'string', default: '0' },
          },
          allowPositionals: true,
        });
        const file = positionals[0];
        if (!file) {
          logError('Missing file argument');
          process.exit(1);
        }
        await cmdInspect(file, parseFloat(values.t ?? '0'));
        break;
      }
      
      case 'doctor': {
        await cmdDoctor();
        break;
      }
      
      case 'render': {
        const { values, positionals } = parseArgs({
          args: restArgs,
          options: {
            fps: { type: 'string', default: '60' },
            out: { type: 'string', default: 'out.mp4' },
            preset: { type: 'string', default: 'h264' },
            crf: { type: 'string', default: '18' },
            audio: { type: 'string' },
            start: { type: 'string' },
            end: { type: 'string' },
            width: { type: 'string' },
            height: { type: 'string' },
          },
          allowPositionals: true,
        });
        const file = positionals[0];
        if (!file) {
          logError('Missing file argument');
          process.exit(1);
        }
        await cmdRender(file, {
          fps: parseInt(values.fps ?? '60'),
          out: values.out ?? 'out.mp4',
          preset: values.preset ?? 'h264',
          crf: parseInt(values.crf ?? '18'),
          audio: values.audio,
          start: values.start ? parseFloat(values.start) : undefined,
          end: values.end ? parseFloat(values.end) : undefined,
          width: values.width ? parseInt(values.width) : undefined,
          height: values.height ? parseInt(values.height) : undefined,
        });
        break;
      }
      
      case 'frames': {
        const { values, positionals } = parseArgs({
          args: restArgs,
          options: {
            fps: { type: 'string', default: '60' },
            format: { type: 'string', default: 'rgba' },
            start: { type: 'string' },
            end: { type: 'string' },
          },
          allowPositionals: true,
        });
        const file = positionals[0];
        if (!file) {
          logError('Missing file argument');
          process.exit(1);
        }
        await cmdFrames(file, {
          fps: parseInt(values.fps ?? '60'),
          format: (values.format ?? 'rgba') as 'rgba' | 'png',
          start: values.start ? parseFloat(values.start) : undefined,
          end: values.end ? parseFloat(values.end) : undefined,
        });
        break;
      }
      
      case 'pngs': {
        const { values, positionals } = parseArgs({
          args: restArgs,
          options: {
            fps: { type: 'string', default: '60' },
            'out-dir': { type: 'string', default: 'frames' },
            start: { type: 'string' },
            end: { type: 'string' },
          },
          allowPositionals: true,
        });
        const file = positionals[0];
        if (!file) {
          logError('Missing file argument');
          process.exit(1);
        }
        await cmdPngs(file, {
          fps: parseInt(values.fps ?? '60'),
          outDir: values['out-dir'] ?? 'frames',
          start: values.start ? parseFloat(values.start) : undefined,
          end: values.end ? parseFloat(values.end) : undefined,
        });
        break;
      }
      
      case 'dev': {
        const { values, positionals } = parseArgs({
          args: restArgs,
          options: {
            port: { type: 'string', default: '3000' },
          },
          allowPositionals: true,
        });
        const file = positionals[0];
        if (!file) {
          logError('Missing file argument');
          process.exit(1);
        }
        await cmdDev(file, parseInt(values.port ?? '3000'));
        break;
      }
      
      case 'stitch': {
        const { values, positionals } = parseArgs({
          args: restArgs,
          options: {
            fps: { type: 'string', default: '60' },
            out: { type: 'string', default: 'out.mp4' },
            preset: { type: 'string', default: 'h264' },
            crf: { type: 'string', default: '18' },
            audio: { type: 'string' },
            transition: { type: 'string', default: 'none' },
            'transition-duration': { type: 'string', default: '0.5' },
            width: { type: 'string' },
            height: { type: 'string' },
          },
          allowPositionals: true,
        });
        
        if (positionals.length === 0) {
          logError('Missing scene files');
          log('Usage: svideo stitch <scene1.sv.ts> <scene2.sv.ts> ... --out output.mp4');
          process.exit(1);
        }
        
        await cmdStitch(positionals, {
          fps: parseInt(values.fps ?? '60'),
          out: values.out ?? 'out.mp4',
          preset: values.preset ?? 'h264',
          crf: parseInt(values.crf ?? '18'),
          audio: values.audio,
          transition: (values.transition ?? 'none') as 'none' | 'fade' | 'crossfade',
          transitionDuration: parseFloat(values['transition-duration'] ?? '0.5'),
          width: values.width ? parseInt(values.width) : undefined,
          height: values.height ? parseInt(values.height) : undefined,
        });
        break;
      }
      
      default:
        logError(`Unknown command: ${command}`);
        log(HELP);
        process.exit(1);
    }
  } catch (e) {
    logError((e as Error).message);
    if (process.env.DEBUG) {
      console.error(e);
    }
    process.exit(1);
  }
}

main();
