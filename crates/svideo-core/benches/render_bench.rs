//! Render benchmarks

use criterion::{criterion_group, criterion_main, Criterion};

fn render_benchmark(_c: &mut Criterion) {
    // Benchmarks will be added here
}

criterion_group!(benches, render_benchmark);
criterion_main!(benches);
