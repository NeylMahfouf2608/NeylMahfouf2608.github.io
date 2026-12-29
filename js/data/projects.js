export const PROJECTS = [
  {
    id: 'arcueid',
    category: 'graphics',
    year: '2026',
    title: 'arcueid — C++20 DirectX 12 Engine',
    metrics: ['C++20 / DX12', 'Bindless Descriptors', 'GPU Particles', 'Ciel Benchmarks'],
    tags: ['C++20', 'DirectX 12', 'HLSL', 'Custom Allocators', 'CMake'],
    summary: {
      en: 'Custom hardware-conscious DirectX 12 rendering engine featuring a bindless descriptor architecture, GPU-driven particle simulation, linear/arena allocators, and the Ciel empirical benchmark suite.',
      fr: 'Moteur de rendu DirectX 12 écrit en C++20 intégrant une architecture bindless, des particules simulées sur GPU, des allocateurs linéaires/arena et la suite de benchmarks Ciel.',
      jp: 'Bindlessディスクリプタ構造、GPUパーティクル、リニア／アリーナアロケータ、Cielベンチマークスイートを備えた自作C++20 / DirectX 12エンジン。',
    },
    highlights: {
      en: [
        'Bindless resource indexing with descriptor heap management to eliminate per-draw binding overhead.',
        'Linear and Arena custom memory allocators designed for zero-fragmentation frame-lifetime allocations.',
        'GPU-driven compute particle system with indirect draw execution.',
        'Dedicated Ciel benchmark harness for empirical frame-time and allocator profiling.',
      ],
      fr: [
        'Architecture bindless avec gestion centralisée des descriptor heaps pour supprimer le surcoût de binding par draw call.',
        'Allocateurs mémoire Linear et Arena conçus pour des allocations par frame sans fragmentation.',
        'Système de particules piloté par Compute Shaders et rendu indirect.',
        'Suite de benchmarks Ciel dédiée au profilage empirique des allocateurs et du frame time.',
      ],
      jp: [
        'Bindlessリソース参照により、ドローコール毎のバインド負荷を削減。',
        'フレーム単位のゼロ断片化を実現するカスタムLinear / Arenaアロケータを実装。',
        'Compute Shader駆動のGPUパーティクルとIndirect Drawパイプライン。',
        '実測ベースで性能検証を行う専用ベンチマークスイート「Ciel」を構築。',
      ],
    },
    snippet: `// Linear frame allocator (zero-overhead reset per frame)
struct LinearAllocator {
    uint8_t* base = nullptr;
    size_t   capacity = 0;
    size_t   offset = 0;

    void* allocate(size_t size, size_t alignment = 16) noexcept {
        const size_t aligned = (offset + (alignment - 1)) & ~(alignment - 1);
        if (aligned + size > capacity) return nullptr;
        offset = aligned + size;
        return base + aligned;
    }

    void reset() noexcept { offset = 0; }
};`,
media: [
    {
      src: './assets/captures/arcueid-01.png',
      caption: {
        en: 'Bindless DirectX 12 viewport — GPU particle pass',
        fr: 'Viewport DirectX 12 bindless — passe de particules GPU',
        jp: 'Bindless DirectX 12 ビューポート — GPUパーティクルパス',
      },
    },
    {
      src: './assets/captures/arcueid-02.png',
      caption: {
        en: 'RenderDoc capture — Descriptor heap & indirect draw',
        fr: 'Capture RenderDoc — Descriptor heap & indirect draw',
        jp: 'RenderDoc キャプチャ — ディスクリプタヒープ＆Indirect Draw',
      },
    },
    {
      src: './assets/captures/arcueid-03.png',
      caption: {
        en: 'Ciel benchmark suite — Linear vs Arena allocator timings',
        fr: 'Suite Ciel — Comparatif Linear vs Arena allocator',
        jp: 'Ciel ベンチマーク — Linear / Arena アロケータ比較',
      },
    },
  ],
  },
  {
    id: 'cpu-pathtracer',
    category: 'graphics',
    year: '2026',
    title: 'CPU_PathTracer — AVX2 SIMD Renderer',
    metrics: ['C++17', 'AVX2 8-Wide SIMD', 'Multithreaded', 'Vulkan + ImGui'],
    tags: ['C++17', 'AVX2 Intrinsics', 'Vulkan', 'SDL2', 'Dear ImGui'],
    summary: {
      en: 'Multithreaded CPU path tracer leveraging AVX2 SIMD intrinsics and Structure-of-Arrays layouts for fast ray-scene intersection, presented via a live Vulkan + Dear ImGui viewport.',
      fr: 'Path tracer CPU multithreadé exploitant les intrinsics AVX2 SIMD et une organisation SoA pour accélérer les intersections, affiché en direct dans un viewport Vulkan + Dear ImGui.',
      jp: 'AVX2 SIMD組込み関数とSoAメモリレイアウトでレイ交差判定を高速化したマルチスレッドCPUパストレーサー。Vulkan + Dear ImGuiでリアルタイム表示。',
    },
    highlights: {
      en: [
        '8-wide AVX2 SIMD packet/intersection math with branchless masking.',
        'Structure-of-Arrays (SoA) memory layout maximizing L1/L2 cache line utilization.',
        'Lock-free tile scheduling across worker threads.',
        'Real-time progressive accumulation blitted to a Vulkan + SDL2 + Dear ImGui frontend.',
      ],
      fr: [
        'Calculs d’intersection vectorisés 8-wide en AVX2 avec masquage branchless.',
        'Organisation mémoire Structure-of-Arrays (SoA) optimisée pour la localité de cache L1/L2.',
        'Ordonnancement de tuiles multithreadé sans contention.',
        'Accumulation progressive affichée temps réel via Vulkan, SDL2 et Dear ImGui.',
      ],
      jp: [
        'ブランチレスな8-wide AVX2 SIMD演算による交差判定の高速化。',
        'L1/L2キャッシュ効率を最大化するSoA（Structure-of-Arrays）データ構造。',
        'ワーカースレッド間での低競合タイルスケジューリング。',
        'Vulkan + SDL2 + Dear ImGuiによるプログレッシブ描画フロントエンド。',
      ],
    },
    snippet: `// Branchless AVX2 ray-sphere discriminant check (8 spheres in parallel)
__m256 ocX = _mm256_sub_ps(rayOx, sphX);
__m256 ocY = _mm256_sub_ps(rayOy, sphY);
__m256 ocZ = _mm256_sub_ps(rayOz, sphZ);

__m256 b = _mm256_fmadd_ps(ocX, rayDx,
           _mm256_fmadd_ps(ocY, rayDy, _mm256_mul_ps(ocZ, rayDz)));
__m256 c = _mm256_sub_ps(
           _mm256_fmadd_ps(ocX, ocX, _mm256_fmadd_ps(ocY, ocY, _mm256_mul_ps(ocZ, ocZ))),
           sphR2);
__m256 disc = _mm256_fmsub_ps(b, b, c);`,
media: [
    {
      src: './assets/captures/arcueid-01.png',
      caption: {
        en: 'Bindless DirectX 12 viewport — GPU particle pass',
        fr: 'Viewport DirectX 12 bindless — passe de particules GPU',
        jp: 'Bindless DirectX 12 ビューポート — GPUパーティクルパス',
      },
    },
    {
      src: './assets/captures/arcueid-02.png',
      caption: {
        en: 'RenderDoc capture — Descriptor heap & indirect draw',
        fr: 'Capture RenderDoc — Descriptor heap & indirect draw',
        jp: 'RenderDoc キャプチャ — ディスクリプタヒープ＆Indirect Draw',
      },
    },
    {
      src: './assets/captures/arcueid-03.png',
      caption: {
        en: 'Ciel benchmark suite — Linear vs Arena allocator timings',
        fr: 'Suite Ciel — Comparatif Linear vs Arena allocator',
        jp: 'Ciel ベンチマーク — Linear / Arena アロケータ比較',
      },
    },
  ],
  },
  {
    id: 'asv-tooling',
    category: 'tools',
    year: '2026',
    title: 'ASV — Unity Custom Editor & Localization Suite',
    metrics: ['Unity Editor', 'Dialogue Graph', 'Paginated CSV', 'Auto Validation'],
    tags: ['C#', 'Unity Editor', 'UI Toolkit / IMGUI', 'CSV Pipeline'],
    summary: {
      en: 'Production-grade Unity Editor tooling featuring a branching dialogue tree editor and a paginated CSV localization suite with automated tag and prefix validation.',
      fr: 'Suite d’outils Unity Editor orientée production : éditeur d’arbres de dialogue à embranchements et éditeur de localisation CSV paginé avec validation automatique des balises et préfixes.',
      jp: '分岐ダイアログツリーエディタおよびタグ・プレフィックス自動検証付きのページ分割CSVローカライズツール（Unity Editor拡張）。',
    },
    highlights: {
      en: [
        'Paginated CSV localization window keeping editor UI responsive on large narrative tables.',
        'Automated validation catching malformed rich-text tags, missing keys, and invalid speaker prefixes before runtime.',
        'Visual branching dialogue tree tailored for writers and narrative designers.',
      ],
      fr: [
        'Interface CSV paginée garantissant une réactivité fluide sur de volumineuses tables narratives.',
        'Validation automatisée détectant les balises corrompues, clés manquantes et préfixes invalides avant le runtime.',
        'Arbre de dialogue visuel pensé pour réduire la friction des narrative designers.',
      ],
      jp: [
        '大規模テキストテーブルでも軽快に動作するページネーション対応CSVエディタ。',
        'リッチテキストタグ崩れやキー欠損、不正プレフィックスを事前検知する自動バリデーション。',
        'シナリオライターが直感的に編集できる分岐ダイアロググラフUI。',
      ],
    },
    snippet: `// Automated localization entry validation (prefix + balanced tag check)
public static ValidationResult ValidateEntry(string key, string text) {
    if (string.IsNullOrWhiteSpace(key) || !key.Contains('_'))
        return ValidationResult.Error("Missing namespace prefix (e.g. DLG_001)");
    if (!HasBalancedRichTextTags(text))
        return ValidationResult.Error("Unbalanced rich-text tag detected");
    return ValidationResult.Ok;
}`,
media: [
    {
      src: './assets/captures/arcueid-01.png',
      caption: {
        en: 'Bindless DirectX 12 viewport — GPU particle pass',
        fr: 'Viewport DirectX 12 bindless — passe de particules GPU',
        jp: 'Bindless DirectX 12 ビューポート — GPUパーティクルパス',
      },
    },
    {
      src: './assets/captures/arcueid-02.png',
      caption: {
        en: 'RenderDoc capture — Descriptor heap & indirect draw',
        fr: 'Capture RenderDoc — Descriptor heap & indirect draw',
        jp: 'RenderDoc キャプチャ — ディスクリプタヒープ＆Indirect Draw',
      },
    },
    {
      src: './assets/captures/arcueid-03.png',
      caption: {
        en: 'Ciel benchmark suite — Linear vs Arena allocator timings',
        fr: 'Suite Ciel — Comparatif Linear vs Arena allocator',
        jp: 'Ciel ベンチマーク — Linear / Arena アロケータ比較',
      },
    },
  ],
  },
  {
    id: 'egg-of-gods',
    category: 'gameplay',
    year: '2026',
    title: 'EggOfGods — Unreal Engine 5 Systems & Control Rig',
    metrics: ['Unreal Engine 5', 'C++ & Blueprint', 'Procedural Control Rig'],
    tags: ['C++', 'Unreal Engine 5', 'Control Rig', 'Blueprints', 'Perforce'],
    summary: {
      en: 'Collaborative Unreal Engine 5 third-person project combining C++ gameplay foundations with procedural Control Rig animation mechanics.',
      fr: 'Projet collaboratif à la troisième personne sous Unreal Engine 5 mêlant architecture gameplay C++ et animations procédurales via Control Rig.',
      jp: 'C++ゲームプレイ基盤とプロシージャルControl Rigアニメーションを組み合わせたUnreal Engine 5チーム制作プロジェクト。',
    },
    highlights: {
      en: [
        'Procedural Control Rig setups driving responsive character poses from runtime gameplay state.',
        'Clean C++ base classes exposing designer-friendly Blueprint extension points.',
        'Team collaboration and asset integration workflow.',
      ],
      fr: [
        'Setups Control Rig procéduraux pilotant les poses du personnage depuis l’état gameplay temps réel.',
        'Classes de base C++ propres exposant des points d’extension clairs en Blueprint pour les designers.',
        'Collaboration en équipe et intégration continue des assets.',
      ],
      jp: [
        '実行時のゲームプレイ状態に応じて姿勢を動的制御するプロシージャルControl Rig。',
        'デザイナーがBlueprintから安全に拡張できるC++基底クラス設計。',
        '複数人チームでのアセット統合とバージョン管理ワークフロー。',
      ],
    },
    snippet: `// Exposing procedural rig parameters cleanly from C++ to AnimBP / Control Rig
USTRUCT(BlueprintType)
struct FProceduralRigState {
    GENERATED_BODY()

    UPROPERTY(BlueprintReadOnly, Category = "Rig")
    FVector LookAtTarget = FVector::ZeroVector;

    UPROPERTY(BlueprintReadOnly, Category = "Rig")
    float LeanAlpha = 0.0f;
};`,
media: [
    {
      src: './assets/captures/arcueid-01.png',
      caption: {
        en: 'Bindless DirectX 12 viewport — GPU particle pass',
        fr: 'Viewport DirectX 12 bindless — passe de particules GPU',
        jp: 'Bindless DirectX 12 ビューポート — GPUパーティクルパス',
      },
    },
    {
      src: './assets/captures/arcueid-02.png',
      caption: {
        en: 'RenderDoc capture — Descriptor heap & indirect draw',
        fr: 'Capture RenderDoc — Descriptor heap & indirect draw',
        jp: 'RenderDoc キャプチャ — ディスクリプタヒープ＆Indirect Draw',
      },
    },
    {
      src: './assets/captures/arcueid-03.png',
      caption: {
        en: 'Ciel benchmark suite — Linear vs Arena allocator timings',
        fr: 'Suite Ciel — Comparatif Linear vs Arena allocator',
        jp: 'Ciel ベンチマーク — Linear / Arena アロケータ比較',
      },
    },
  ],
  },
];
