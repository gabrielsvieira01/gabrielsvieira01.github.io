/* ---- shared/bosque-engine3d.js ---- */
/* Motor Botânico 3D Híbrido (WebGL2 + Diorama Isométrico) — 10 espécies.
 * Extraído do simulador do usuário com suporte a:
 *  - Fundo transparente opcional (transparentBg) para sprites PNG e card QG
 *  - preserveDrawingBuffer opcional para captura via canvas.toDataURL
 *  - showScaleBar opcional
 *  - Uniform uDormancy para sinalizar outono/dormência também em perenifólias
 *  - Helper TreeSim.simulateToDay(speciesId, seed, targetDay, envOverrides)
 */

/* ===== species.js ===== */
(function(global) {
  'use strict';

  const TreeSim = global.TreeSim = global.TreeSim || {};

  const SPECIES = {
    oak: {
      id: 'oak',
      name: 'Carvalho-europeu',
      scientificName: 'Quercus robur',
      tagline: 'Copa ampla, madeira densa e folhas lobadas caducifólias',
      description: 'Árvore caducifólia longeva de copa larga e arquitetura decurrente.',
      evergreen: false,
      seed: { widthM: 0.019, heightM: 0.028, depthM: 0.036, color: '#7c532e', capColor: '#56381d', shape: 'acorn', imbibitionDays: 2.6, germinationDays: 6.4, initialEnergy: 15.0, epigeal: false },
      architecture: { maxHeightM: 17.5, maxAgeYears: 80, apicalDominance: 0.44, branchAngleDeg: 54, branchAngleSpread: 14, whorlBranching: false, branchingProbability: 0.64, maxOrder: 5, internodeBaseM: 0.036, internodeMatureM: 0.47, growthRate: 1.0, pipeExponent: 2.18, leafAreaToRadius: 0.012, phototropism: 0.36, gravitropism: 0.22, droopFactor: 0.11, tortuosity: 0.17, selfPruneLightThreshold: 0.18, buttressStrength: 0.58 },
      roots: { taprootStrength: 0.72, lateralAngleDeg: 72, maxDepthM: 5.5, maxSpreadM: 7.4, hydrotropism: 0.56, gravitropism: 0.44, branchingRate: 0.66, colorYoung: '#e6d8bc', colorMature: '#6b4c32' },
      foliage: {
        leafShape: 'lobed', leafSizeM: 0.118, clusterScale: 1.08, leavesPerNode: 6,
        budbreakDay: 14, bloomStartDay: 18, bloomDurationDays: 18, bloomBeforeLeaves: false,
        senescenceStartDay: 192, leafDropEndDay: 266,
        colors: { cotyledon: '#7ab648', bud: '#8c6239', springLeaf: '#8cc63f', summerLeaf: '#346e2a', summerDeep: '#1f491a', autumnEarly: '#d99b26', autumnPeak: '#c45b1c', autumnLate: '#8a3a14', bloom: '#b8c454', bloomCenter: '#8f9638', fruit: '#7a5229' },
        fruitType: 'acorn', fruitStartDay: 142, fruitDropDay: 230, matureAgeYears: 5.0
      },
      bark: { herbaceousColor: '#689a3b', youngColor: '#7a634b', matureColor: '#4a3a2d', deepFurrowColor: '#261c15', highlightColor: '#6d5846', furrowIntensity: 0.9, lenticels: false, mossTendency: 0.62, heartwoodColor: '#5c3c24', sapwoodColor: '#d9be92', cambiumColor: '#b7c67e' }
    },
    ipe: {
      id: 'ipe',
      name: 'Ipê-amarelo',
      scientificName: 'Handroanthus albus',
      tagline: 'Tronco escultural tortuoso e florada dourada explosiva sem folhas',
      description: 'Árvore nativa emblemática do Brasil, famosa pelo tronco tortuoso e florada amarelo-ouro.',
      evergreen: false,
      seed: { widthM: 0.024, heightM: 0.011, depthM: 0.022, color: '#c9a976', capColor: '#8d6b3e', shape: 'winged', imbibitionDays: 2.0, germinationDays: 5.6, initialEnergy: 10.8, epigeal: true },
      architecture: { maxHeightM: 15.8, maxAgeYears: 75, apicalDominance: 0.40, branchAngleDeg: 53, branchAngleSpread: 16, whorlBranching: false, branchingProbability: 0.60, maxOrder: 5, internodeBaseM: 0.038, internodeMatureM: 0.44, growthRate: 1.06, pipeExponent: 2.12, leafAreaToRadius: 0.0115, phototropism: 0.38, gravitropism: 0.20, droopFactor: 0.08, tortuosity: 0.28, selfPruneLightThreshold: 0.19, buttressStrength: 0.44 },
      roots: { taprootStrength: 0.64, lateralAngleDeg: 72, maxDepthM: 5.0, maxSpreadM: 6.8, hydrotropism: 0.60, gravitropism: 0.40, branchingRate: 0.64, colorYoung: '#dfd0ad', colorMature: '#73583c' },
      foliage: {
        leafShape: 'palmate', leafSizeM: 0.125, clusterScale: 1.04, leavesPerNode: 6,
        budbreakDay: 26, bloomStartDay: 4, bloomDurationDays: 24, bloomBeforeLeaves: true,
        senescenceStartDay: 205, leafDropEndDay: 274,
        colors: { cotyledon: '#84be46', bud: '#9a7b4f', springLeaf: '#8dc647', summerLeaf: '#3f7631', summerDeep: '#275220', autumnEarly: '#c9a632', autumnPeak: '#a97b28', autumnLate: '#7d5b28', bloom: '#ffd21f', bloomCenter: '#d97b0c', fruit: '#6d5634' },
        fruitType: 'pod', fruitStartDay: 36, fruitDropDay: 108, matureAgeYears: 4.0
      },
      bark: { herbaceousColor: '#72a142', youngColor: '#8d7d66', matureColor: '#665b4d', deepFurrowColor: '#362f26', highlightColor: '#8a7e6e', furrowIntensity: 0.88, lenticels: false, mossTendency: 0.45, heartwoodColor: '#4c381f', sapwoodColor: '#cfb98e', cambiumColor: '#b4c278' }
    },
    cherry: {
      id: 'cherry',
      name: 'Cerejeira-ornamental',
      scientificName: 'Prunus serrulata',
      tagline: 'Copa em taça, casca com lenticelas e florada rosada na primavera',
      description: 'Árvore ornamental caducifólia de copa aberta e nuvem de flores branco-rosadas.',
      evergreen: false,
      seed: { widthM: 0.011, heightM: 0.014, depthM: 0.028, color: '#a87d51', capColor: '#7a5533', shape: 'pit', imbibitionDays: 2.4, germinationDays: 6.0, initialEnergy: 11.5, epigeal: true },
      architecture: { maxHeightM: 13.0, maxAgeYears: 60, apicalDominance: 0.36, branchAngleDeg: 48, branchAngleSpread: 13, whorlBranching: false, branchingProbability: 0.66, maxOrder: 5, internodeBaseM: 0.032, internodeMatureM: 0.40, growthRate: 1.10, pipeExponent: 2.10, leafAreaToRadius: 0.0105, phototropism: 0.38, gravitropism: 0.22, droopFactor: 0.16, tortuosity: 0.13, selfPruneLightThreshold: 0.18, buttressStrength: 0.34 },
      roots: { taprootStrength: 0.42, lateralAngleDeg: 76, maxDepthM: 3.8, maxSpreadM: 6.2, hydrotropism: 0.62, gravitropism: 0.32, branchingRate: 0.72, colorYoung: '#e8d2be', colorMature: '#7a4736' },
      foliage: {
        leafShape: 'serrated', leafSizeM: 0.098, clusterScale: 0.98, leavesPerNode: 7,
        budbreakDay: 26, bloomStartDay: 6, bloomDurationDays: 22, bloomBeforeLeaves: true,
        senescenceStartDay: 188, leafDropEndDay: 258,
        colors: { cotyledon: '#7eb84c', bud: '#944a4c', springLeaf: '#9ac452', summerLeaf: '#3b7330', summerDeep: '#244e1f', autumnEarly: '#e07a2f', autumnPeak: '#c92a2a', autumnLate: '#7d1522', bloom: '#ffd6e6', bloomCenter: '#e06c9f', fruit: '#541222' },
        fruitType: 'cherry', fruitStartDay: 62, fruitDropDay: 122, matureAgeYears: 3.5
      },
      bark: { herbaceousColor: '#6f9c42', youngColor: '#8c4b3b', matureColor: '#5c2e24', deepFurrowColor: '#361812', highlightColor: '#9e5d4b', furrowIntensity: 0.35, lenticels: true, mossTendency: 0.35, heartwoodColor: '#7a3b28', sapwoodColor: '#e3c4a4', cambiumColor: '#b9c480' }
    },
    pine: {
      id: 'pine',
      name: 'Pinheiro-do-Paraná (Araucária)',
      scientificName: 'Araucaria angustifolia',
      tagline: 'Conífera nativa de copa em candelabro, galhos verticilados e pinhões',
      description: 'Conífera perenifólia símbolo do Sul do Brasil.',
      evergreen: true,
      seed: { widthM: 0.017, heightM: 0.048, depthM: 0.038, color: '#8f4426', capColor: '#c99762', shape: 'pinhao', imbibitionDays: 2.6, germinationDays: 6.4, initialEnergy: 16.0, epigeal: false },
      architecture: { maxHeightM: 19.5, maxAgeYears: 85, apicalDominance: 0.90, branchAngleDeg: 78, branchAngleSpread: 6, whorlBranching: true, branchingProbability: 0.64, maxOrder: 4, internodeBaseM: 0.042, internodeMatureM: 0.50, growthRate: 1.0, pipeExponent: 2.24, leafAreaToRadius: 0.010, phototropism: 0.28, gravitropism: 0.62, droopFactor: 0.03, tortuosity: 0.03, selfPruneLightThreshold: 0.22, buttressStrength: 0.40 },
      roots: { taprootStrength: 0.76, lateralAngleDeg: 70, maxDepthM: 5.8, maxSpreadM: 7.0, hydrotropism: 0.48, gravitropism: 0.48, branchingRate: 0.60, colorYoung: '#e0c9aa', colorMature: '#784632' },
      foliage: {
        leafShape: 'needle', leafSizeM: 0.115, clusterScale: 1.24, leavesPerNode: 5,
        budbreakDay: 10, bloomStartDay: 15, bloomDurationDays: 28, bloomBeforeLeaves: false,
        senescenceStartDay: 365, leafDropEndDay: 365,
        colors: { cotyledon: '#639b41', bud: '#7d5a3b', springLeaf: '#4c8c38', summerLeaf: '#265c29', summerDeep: '#163d1b', autumnEarly: '#2a5e2c', autumnPeak: '#235226', autumnLate: '#1d4721', bloom: '#b89452', bloomCenter: '#876530', fruit: '#6e4c2e' },
        fruitType: 'cone', fruitStartDay: 120, fruitDropDay: 245, matureAgeYears: 6.0
      },
      bark: { herbaceousColor: '#54873a', youngColor: '#7d4d38', matureColor: '#5c3426', deepFurrowColor: '#331912', highlightColor: '#8f5942', furrowIntensity: 0.78, lenticels: false, mossTendency: 0.30, heartwoodColor: '#8c5a3c', sapwoodColor: '#e8d5b5', cambiumColor: '#aebc78' }
    },
    mango: {
      id: 'mango',
      name: 'Mangueira',
      scientificName: 'Mangifera indica',
      tagline: 'Frutífera tropical perenifólia de brotação acobreada e mangas aromáticas',
      description: 'Árvore frutífera tropical perenifólia de copa densa e arredondada.',
      evergreen: true,
      category: 'fruit',
      seed: { widthM: 0.024, heightM: 0.042, depthM: 0.040, color: '#cbb289', capColor: '#a68b60', shape: 'mango_pit', imbibitionDays: 2.8, germinationDays: 6.8, initialEnergy: 16.5, epigeal: false },
      architecture: { maxHeightM: 14.5, maxAgeYears: 80, apicalDominance: 0.42, branchAngleDeg: 52, branchAngleSpread: 14, whorlBranching: false, branchingProbability: 0.65, maxOrder: 5, internodeBaseM: 0.036, internodeMatureM: 0.42, growthRate: 1.04, pipeExponent: 2.16, leafAreaToRadius: 0.0112, phototropism: 0.36, gravitropism: 0.22, droopFactor: 0.14, tortuosity: 0.14, selfPruneLightThreshold: 0.18, buttressStrength: 0.40 },
      roots: { taprootStrength: 0.78, lateralAngleDeg: 70, maxDepthM: 5.4, maxSpreadM: 6.8, hydrotropism: 0.56, gravitropism: 0.46, branchingRate: 0.64, colorYoung: '#e3d2b4', colorMature: '#6e4e35' },
      foliage: {
        leafShape: 'lanceolate', leafSizeM: 0.18, clusterScale: 1.08, leavesPerNode: 6, bronzeFlush: true,
        budbreakDay: 10, bloomStartDay: 18, bloomDurationDays: 30, bloomBeforeLeaves: false,
        senescenceStartDay: 365, leafDropEndDay: 365,
        colors: { cotyledon: '#7cb548', bud: '#9e532b', springLeaf: '#b95f34', summerLeaf: '#26612b', summerDeep: '#153d1a', autumnEarly: '#2e662f', autumnPeak: '#235425', autumnLate: '#1a421e', bloom: '#f2d399', bloomCenter: '#c95c48', fruit: '#e86f25' },
        fruitType: 'mango', fruitStartDay: 85, fruitDropDay: 215, matureAgeYears: 4.0, stage6TargetDoy: 155
      },
      bark: { herbaceousColor: '#69993c', youngColor: '#7a634b', matureColor: '#544336', deepFurrowColor: '#2e221a', highlightColor: '#786452', furrowIntensity: 0.72, lenticels: false, mossTendency: 0.38, heartwoodColor: '#6b472b', sapwoodColor: '#dcc39a', cambiumColor: '#b5c47c' }
    },
    orange: {
      id: 'orange',
      name: 'Laranjeira',
      scientificName: 'Citrus × sinensis',
      tagline: 'Frutífera cítrica perenifólia de flor-de-laranjeira e frutos dourados',
      description: 'Árvore frutífera cítrica de porte compacto e copa globosa sempre-verde.',
      evergreen: true,
      category: 'fruit',
      seed: { widthM: 0.011, heightM: 0.016, depthM: 0.025, color: '#e0cfa9', capColor: '#c4b082', shape: 'citrus', imbibitionDays: 2.2, germinationDays: 5.8, initialEnergy: 11.2, epigeal: true },
      architecture: { maxHeightM: 7.2, maxAgeYears: 55, apicalDominance: 0.36, branchAngleDeg: 48, branchAngleSpread: 13, whorlBranching: false, branchingProbability: 0.68, maxOrder: 5, internodeBaseM: 0.028, internodeMatureM: 0.28, growthRate: 0.92, pipeExponent: 2.12, leafAreaToRadius: 0.012, phototropism: 0.38, gravitropism: 0.24, droopFactor: 0.10, tortuosity: 0.13, selfPruneLightThreshold: 0.18, buttressStrength: 0.25 },
      roots: { taprootStrength: 0.56, lateralAngleDeg: 74, maxDepthM: 3.2, maxSpreadM: 4.5, hydrotropism: 0.62, gravitropism: 0.38, branchingRate: 0.70, colorYoung: '#ebdcb8', colorMature: '#826444' },
      foliage: {
        leafShape: 'elliptic', leafSizeM: 0.10, clusterScale: 1.05, leavesPerNode: 6,
        budbreakDay: 10, bloomStartDay: 12, bloomDurationDays: 28, bloomBeforeLeaves: false,
        senescenceStartDay: 365, leafDropEndDay: 365,
        colors: { cotyledon: '#7cc242', bud: '#6ea33a', springLeaf: '#6eb83b', summerLeaf: '#225e24', summerDeep: '#143d17', autumnEarly: '#266127', autumnPeak: '#1f5220', autumnLate: '#174019', bloom: '#fffdf7', bloomCenter: '#f0b829', fruit: '#f27d16' },
        fruitType: 'orange', fruitStartDay: 80, fruitDropDay: 240, matureAgeYears: 3.0, stage6TargetDoy: 165
      },
      bark: { herbaceousColor: '#669e38', youngColor: '#7a7558', matureColor: '#5c5342', deepFurrowColor: '#363026', highlightColor: '#827862', furrowIntensity: 0.42, lenticels: false, mossTendency: 0.28, heartwoodColor: '#9c8357', sapwoodColor: '#ebdab2', cambiumColor: '#b9c97d' }
    },
    apple: {
      id: 'apple',
      name: 'Macieira',
      scientificName: 'Malus domestica',
      tagline: 'Frutífera caducifólia de florada rosada e copa carregada de maçãs',
      description: 'Árvore frutífera caducifólia de copa aberta e ramos arqueados.',
      evergreen: false,
      category: 'fruit',
      seed: { widthM: 0.009, heightM: 0.014, depthM: 0.024, color: '#52341f', capColor: '#362113', shape: 'pip', imbibitionDays: 2.3, germinationDays: 5.9, initialEnergy: 11.0, epigeal: true },
      architecture: { maxHeightM: 8.6, maxAgeYears: 60, apicalDominance: 0.35, branchAngleDeg: 56, branchAngleSpread: 14, whorlBranching: false, branchingProbability: 0.66, maxOrder: 5, internodeBaseM: 0.030, internodeMatureM: 0.31, growthRate: 0.95, pipeExponent: 2.12, leafAreaToRadius: 0.0118, phototropism: 0.38, gravitropism: 0.22, droopFactor: 0.15, tortuosity: 0.18, selfPruneLightThreshold: 0.18, buttressStrength: 0.30 },
      roots: { taprootStrength: 0.52, lateralAngleDeg: 75, maxDepthM: 3.5, maxSpreadM: 5.2, hydrotropism: 0.60, gravitropism: 0.36, branchingRate: 0.68, colorYoung: '#e6d3b8', colorMature: '#78563c' },
      foliage: {
        leafShape: 'serrated', leafSizeM: 0.105, clusterScale: 1.04, leavesPerNode: 6,
        budbreakDay: 14, bloomStartDay: 16, bloomDurationDays: 24, bloomBeforeLeaves: false,
        senescenceStartDay: 196, leafDropEndDay: 266,
        colors: { cotyledon: '#7ec248', bud: '#8c5346', springLeaf: '#7ec443', summerLeaf: '#34732b', summerDeep: '#1e4a19', autumnEarly: '#e3b234', autumnPeak: '#d17b24', autumnLate: '#9c4c1b', bloom: '#fff0f3', bloomCenter: '#f2b632', fruit: '#cf2525' },
        fruitType: 'apple', fruitStartDay: 95, fruitDropDay: 225, matureAgeYears: 3.2, stage6TargetDoy: 168
      },
      bark: { herbaceousColor: '#6f9c40', youngColor: '#7d6250', matureColor: '#544238', deepFurrowColor: '#2e221d', highlightColor: '#7a6559', furrowIntensity: 0.58, lenticels: true, mossTendency: 0.42, heartwoodColor: '#7a4b32', sapwoodColor: '#e2c9a6', cambiumColor: '#b7c47c' }
    },
    jabuticaba: {
      id: 'jabuticaba',
      name: 'Jabuticabeira',
      scientificName: 'Plinia cauliflora',
      tagline: 'Frutífera nativa de casca marmorizada e caulifloria direta no tronco',
      description: 'Frutífera nativa da Mata Atlântica célebre pela caulifloria.',
      evergreen: true,
      category: 'fruit',
      seed: { widthM: 0.014, heightM: 0.015, depthM: 0.026, color: '#8f6b4b', capColor: '#664930', shape: 'jabuticaba_seed', imbibitionDays: 2.4, germinationDays: 6.0, initialEnergy: 12.0, epigeal: false },
      architecture: { maxHeightM: 8.2, maxAgeYears: 70, apicalDominance: 0.34, branchAngleDeg: 46, branchAngleSpread: 14, whorlBranching: false, branchingProbability: 0.66, maxOrder: 5, internodeBaseM: 0.029, internodeMatureM: 0.29, growthRate: 0.88, pipeExponent: 2.14, leafAreaToRadius: 0.015, phototropism: 0.36, gravitropism: 0.22, droopFactor: 0.12, tortuosity: 0.20, selfPruneLightThreshold: 0.18, buttressStrength: 0.32 },
      roots: { taprootStrength: 0.58, lateralAngleDeg: 74, maxDepthM: 3.4, maxSpreadM: 4.8, hydrotropism: 0.62, gravitropism: 0.38, branchingRate: 0.68, colorYoung: '#e5d4bc', colorMature: '#7d624c' },
      foliage: {
        leafShape: 'elliptic', leafSizeM: 0.075, clusterScale: 0.96, leavesPerNode: 7, cauliflory: true,
        budbreakDay: 10, bloomStartDay: 15, bloomDurationDays: 22, bloomBeforeLeaves: false,
        senescenceStartDay: 365, leafDropEndDay: 365,
        colors: { cotyledon: '#86b84c', bud: '#a85a3a', springLeaf: '#c26b46', summerLeaf: '#2d6b2d', summerDeep: '#18451b', autumnEarly: '#316e31', autumnPeak: '#265c27', autumnLate: '#1d4a1e', bloom: '#fffef5', bloomCenter: '#f5e298', fruit: '#26102e' },
        fruitType: 'jabuticaba', fruitStartDay: 45, fruitDropDay: 210, matureAgeYears: 3.5, stage6TargetDoy: 140
      },
      bark: { mottled: true, herbaceousColor: '#789e48', youngColor: '#b59472', matureColor: '#9c7e62', deepFurrowColor: '#6b4e3c', highlightColor: '#d4bea3', furrowIntensity: 0.35, lenticels: false, mossTendency: 0.25, heartwoodColor: '#78583e', sapwoodColor: '#e2cca9', cambiumColor: '#b7c47c' }
    },
    willow: {
      id: 'willow',
      name: 'Salgueiro-chorão',
      scientificName: 'Salix babylonica',
      tagline: 'Copa pendente em cascata de ramos flexíveis que balançam ao vento',
      description: 'Árvore ornamental caducifólia de crescimento rápido e cortinas pendentes.',
      evergreen: false,
      category: 'ornamental',
      seed: { widthM: 0.010, heightM: 0.016, depthM: 0.018, color: '#b8a87a', capColor: '#8c7d55', shape: 'winged', imbibitionDays: 1.8, germinationDays: 5.0, initialEnergy: 10.5, epigeal: true },
      architecture: { maxHeightM: 13.5, maxAgeYears: 65, apicalDominance: 0.42, branchAngleDeg: 46, branchAngleSpread: 13, whorlBranching: false, weeping: true, branchingProbability: 0.68, maxOrder: 5, internodeBaseM: 0.036, internodeMatureM: 0.40, growthRate: 1.12, pipeExponent: 2.12, leafAreaToRadius: 0.011, phototropism: 0.32, gravitropism: 0.24, droopFactor: 0.28, tortuosity: 0.14, selfPruneLightThreshold: 0.17, buttressStrength: 0.42 },
      roots: { taprootStrength: 0.48, lateralAngleDeg: 78, maxDepthM: 4.2, maxSpreadM: 7.6, hydrotropism: 0.78, gravitropism: 0.34, branchingRate: 0.76, colorYoung: '#e6d8bc', colorMature: '#6e583e' },
      foliage: {
        leafShape: 'willow', leafSizeM: 0.14, clusterScale: 1.05, leavesPerNode: 7,
        budbreakDay: 8, bloomStartDay: 6, bloomDurationDays: 22, bloomBeforeLeaves: false,
        senescenceStartDay: 204, leafDropEndDay: 274,
        colors: { cotyledon: '#88c74a', bud: '#9ea84c', springLeaf: '#9bd14f', summerLeaf: '#528c38', summerDeep: '#2e5c24', autumnEarly: '#d9c53b', autumnPeak: '#c49d28', autumnLate: '#916e1f', bloom: '#dce079', bloomCenter: '#a8ab44', fruit: '#c7bd78' },
        fruitType: 'catkin', fruitStartDay: 35, fruitDropDay: 110, matureAgeYears: 3.5, stage6TargetDoy: 115
      },
      bark: { herbaceousColor: '#7eb346', youngColor: '#8a8255', matureColor: '#595042', deepFurrowColor: '#2e2922', highlightColor: '#7d7362', furrowIntensity: 0.80, lenticels: false, mossTendency: 0.55, heartwoodColor: '#7a5c3f', sapwoodColor: '#e3d1b0', cambiumColor: '#bac97f' }
    },
    flamboyant: {
      id: 'flamboyant',
      name: 'Flamboyant',
      scientificName: 'Delonix regia',
      tagline: 'Copa ampla em guarda-chuva, sapopemas marcantes e florada escarlate',
      description: 'Árvore ornamental tropical de copa em guarda-chuva e florada vermelho-escarlate.',
      evergreen: false,
      category: 'ornamental',
      seed: { widthM: 0.012, heightM: 0.024, depthM: 0.030, color: '#593b24', capColor: '#3d2616', shape: 'flamboyant_seed', imbibitionDays: 2.5, germinationDays: 6.2, initialEnergy: 13.5, epigeal: true },
      architecture: { maxHeightM: 11.8, maxAgeYears: 65, apicalDominance: 0.30, branchAngleDeg: 64, branchAngleSpread: 14, whorlBranching: false, umbrellaCrown: true, branchingProbability: 0.66, maxOrder: 5, internodeBaseM: 0.038, internodeMatureM: 0.42, growthRate: 1.08, pipeExponent: 2.15, leafAreaToRadius: 0.010, phototropism: 0.38, gravitropism: 0.20, droopFactor: 0.10, tortuosity: 0.16, selfPruneLightThreshold: 0.19, buttressStrength: 0.72 },
      roots: { taprootStrength: 0.48, lateralAngleDeg: 80, maxDepthM: 3.8, maxSpreadM: 7.8, hydrotropism: 0.58, gravitropism: 0.32, branchingRate: 0.72, colorYoung: '#dfd0b4', colorMature: '#736558' },
      foliage: {
        leafShape: 'bipinnate', leafSizeM: 0.20, clusterScale: 1.16, leavesPerNode: 6,
        budbreakDay: 16, bloomStartDay: 72, bloomDurationDays: 75, bloomBeforeLeaves: false,
        senescenceStartDay: 208, leafDropEndDay: 270,
        colors: { cotyledon: '#86c449', bud: '#8c6942', springLeaf: '#89cc45', summerLeaf: '#347d2a', summerDeep: '#1d521a', autumnEarly: '#d9b532', autumnPeak: '#c78322', autumnLate: '#8c5319', bloom: '#f0341a', bloomCenter: '#ffd038', fruit: '#3d2415' },
        fruitType: 'flamboyant_pod', fruitStartDay: 148, fruitDropDay: 260, matureAgeYears: 4.5, stage6TargetDoy: 112
      },
      bark: { herbaceousColor: '#6d9c40', youngColor: '#8d877c', matureColor: '#7a756c', deepFurrowColor: '#4a4640', highlightColor: '#a6a095', furrowIntensity: 0.42, lenticels: false, mossTendency: 0.2, heartwoodColor: '#7d6347', sapwoodColor: '#e5d4b6', cambiumColor: '#b5c47c' }
    }
  };

  TreeSim.SPECIES = SPECIES;
  TreeSim.SPECIES_ORDER = ['oak', 'ipe', 'cherry', 'pine', 'mango', 'orange', 'apple', 'jabuticaba', 'willow', 'flamboyant'];
  TreeSim.getSpecies = function(id) { return SPECIES[id] || SPECIES.oak; };
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== environment3d.js ===== */
(function(global) {
  'use strict';
  const TreeSim = global.TreeSim = global.TreeSim || {};
  const SEASON_NAMES = ['Primavera', 'Verão', 'Outono', 'Inverno'];
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  TreeSim.createRng = function createRng(seed) {
    let state = (seed >>> 0) || 1;
    function next() {
      state |= 0;
      state = (state + 0x6D2B79F5) | 0;
      let t = Math.imul(state ^ (state >>> 15), 1 | state);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }
    next.range = (min, max) => min + (max - min) * next();
    next.int = (min, max) => Math.floor(min + (max - min + 1) * next());
    return next;
  };

  class Environment3D {
    constructor(seed) {
      this.seed = seed || 4219;
      this.rng = TreeSim.createRng(this.seed * 7919 + 13);
      this.day = 0; this.year = 0; this.dayOfYear = 0;
      this.seasonIndex = 0; this.seasonName = SEASON_NAMES[0];
      this.temperatureC = 17; this.photoperiod = 0.52;
      this.sunDirX = 0.52; this.sunDirY = 0.76; this.sunDirZ = 0.39;
      this.effectiveSun = 0.85; this.cloudCover = 0.22;
      this.isRaining = false; this.rainRate = 0;
      this.windTime = 0; this.windCurrent = 0.15; this.windGust = 0;
      this.windX = 0.12; this.windZ = 0.06;
      this._frontTimer = 4.5; this._targetClouds = 0.25; this._targetRain = 0;
      this.controls = { sunIntensity: 1.0, rainLevel: 0.75, windLevel: 0.45, soilFertility: 0.95, sunAngleRad: null, lockedSeason: null };

      const nx = 16, ny = 10, nz = 16, total = nx * ny * nz;
      this.soil = { nx, ny, nz, minX: -7.0, maxX: 7.0, minZ: -7.0, maxZ: 7.0, maxDepth: 5.6, moisture: new Float32Array(total), nutrients: new Float32Array(total), litter: new Float32Array(nx * nz), version: 1 };
      this._soilScratchM = new Float32Array(total);
      this._initSoil();

      const lx = 16, ly = 16, lz = 16, lTotal = lx * ly * lz;
      this.light = { nx: lx, ny: ly, nz: lz, minX: -2, maxX: 2, minY: 0, maxY: 3, minZ: -2, maxZ: 2, grid: new Float32Array(lTotal), shadeDensity: new Float32Array(lTotal) };
      this.light.grid.fill(1.0);
    }

    _soilIdx(ix, iy, iz) { return (iy * this.soil.nz + iz) * this.soil.nx + ix; }

    _initSoil() {
      const s = this.soil, fert = this.controls.soilFertility;
      for (let iy = 0; iy < s.ny; iy++) {
        const depth = ((iy + 0.5) / s.ny) * s.maxDepth;
        const baseM = depth < 0.25 ? 0.56 : depth < 1.2 ? 0.62 : depth < 3.8 ? 0.72 : 0.92;
        const baseN = (depth < 0.25 ? 0.88 : depth < 1.2 ? 0.76 : depth < 3.6 ? 0.44 : 0.22) * fert;
        for (let iz = 0; iz < s.nz; iz++) {
          for (let ix = 0; ix < s.nx; ix++) {
            const idx = this._soilIdx(ix, iy, iz);
            const jitter = (this.rng() - 0.5) * 0.08;
            s.moisture[idx] = clamp(baseM + jitter, 0.15, 0.98);
            s.nutrients[idx] = clamp(baseN + jitter * 0.7, 0.08, 1.0);
          }
        }
      }
      for (let i = 0; i < s.litter.length; i++) s.litter[i] = 0.18 + this.rng() * 0.12;
    }

    step(dtDays, dtRealSec) {
      if (dtRealSec > 0) {
        this.windTime += dtRealSec;
        const wl = this.controls.windLevel;
        const base = Math.sin(this.windTime * 0.85) * 0.48 + Math.sin(this.windTime * 1.93 + 1.4) * 0.28 + Math.sin(this.windTime * 3.71 + 0.6) * 0.14;
        const gust = Math.max(0, Math.sin(this.windTime * 0.37 - 0.8)) * 0.55;
        this.windGust = gust * wl;
        this.windCurrent = (base + gust) * wl;
        const windAng = 0.45 + Math.sin(this.windTime * 0.22) * 0.55;
        this.windX = Math.cos(windAng) * this.windCurrent;
        this.windZ = Math.sin(windAng) * this.windCurrent;
      }
      if (dtDays <= 0) return;

      this.day += dtDays;
      this.year = Math.floor(this.day / 365);
      if (this.controls.lockedSeason !== null && this.controls.lockedSeason !== undefined) {
        const ls = this.controls.lockedSeason;
        this.seasonIndex = ls;
        this.dayOfYear = ls * 91.25 + (this.day % 91.25);
      } else {
        this.dayOfYear = this.day % 365;
        this.seasonIndex = Math.min(3, Math.floor(this.dayOfYear / 91.25));
      }
      this.seasonName = SEASON_NAMES[this.seasonIndex];

      const phase = ((this.dayOfYear - 45) / 365) * Math.PI * 2;
      const seasonWave = Math.sin(phase);
      this.photoperiod = clamp(0.54 + seasonWave * 0.17, 0.34, 0.74);

      this._frontTimer -= dtDays;
      if (this._frontTimer <= 0) {
        this._frontTimer = this.rng.range(3.5, 11.0);
        const rl = this.controls.rainLevel;
        const rainProb = clamp(0.24 * rl * (this.seasonIndex === 1 ? 1.15 : this.seasonIndex === 3 ? 0.85 : 1.0), 0, 0.82);
        if (rl > 0.05 && this.rng() < rainProb) {
          this._targetClouds = this.rng.range(0.62, 0.94);
          this._targetRain = clamp(this.rng.range(0.32, 0.95) * rl, 0, 1.3);
        } else {
          this._targetClouds = this.rng.range(0.08, 0.42);
          this._targetRain = 0;
        }
      }
      const wAlpha = 1 - Math.exp(-dtDays * 0.45);
      this.cloudCover = lerp(this.cloudCover, this._targetClouds, wAlpha);
      this.rainRate = this.controls.rainLevel <= 0.02 ? 0 : lerp(this.rainRate, this._targetRain, wAlpha);
      this.isRaining = this.rainRate > 0.18;
      this.temperatureC = clamp(17.5 + seasonWave * 10.2 - this.rainRate * 3.2 + (this.rng() - 0.5) * 0.6, 2, 34);

      const elev = clamp(0.62 + seasonWave * 0.32, 0.36, 1.18);
      const azim = (this.controls.sunAngleRad !== null && this.controls.sunAngleRad !== undefined)
        ? this.controls.sunAngleRad
        : 0.68 + Math.sin((this.dayOfYear / 365) * Math.PI * 2) * 0.42;
      const cosE = Math.cos(elev);
      this.sunDirX = Math.sin(azim) * cosE;
      this.sunDirY = Math.sin(elev);
      this.sunDirZ = Math.cos(azim) * cosE;
      this.effectiveSun = clamp(this.controls.sunIntensity * (1 - this.cloudCover * 0.48) * (0.65 + this.photoperiod * 0.6), 0.12, 1.35);
      this.updateSoil(dtDays);
    }

    getHorizonInfo(depthM) {
      if (depthM < 0.16) return { code: 'O', name: 'Horizonte O — Serapilheira', resistance: 0.05 };
      if (depthM < 1.15) return { code: 'A', name: 'Horizonte A — Solo Fértil', resistance: 0.15 };
      if (depthM < 3.70) return { code: 'B', name: 'Horizonte B — Subsolo Argiloso', resistance: 0.38 };
      return { code: 'C', name: 'Horizonte C — Rocha e Lençol', resistance: 0.72 };
    }

    sampleSoil(x, y, z) {
      const s = this.soil, depth = Math.max(0, -y);
      const fx = clamp(((x - s.minX) / (s.maxX - s.minX)) * s.nx - 0.5, 0, s.nx - 1.001);
      const fz = clamp(((z - s.minZ) / (s.maxZ - s.minZ)) * s.nz - 0.5, 0, s.nz - 1.001);
      const fy = clamp((depth / s.maxDepth) * s.ny - 0.5, 0, s.ny - 1.001);
      const x0 = Math.floor(fx), x1 = Math.min(s.nx - 1, x0 + 1), tx = fx - x0;
      const y0 = Math.floor(fy), y1 = Math.min(s.ny - 1, y0 + 1), ty = fy - y0;
      const z0 = Math.floor(fz), z1 = Math.min(s.nz - 1, z0 + 1), tz = fz - z0;
      const sampleField = (arr) => {
        const c00 = lerp(arr[this._soilIdx(x0, y0, z0)], arr[this._soilIdx(x1, y0, z0)], tx);
        const c10 = lerp(arr[this._soilIdx(x0, y1, z0)], arr[this._soilIdx(x1, y1, z0)], tx);
        const c01 = lerp(arr[this._soilIdx(x0, y0, z1)], arr[this._soilIdx(x1, y0, z1)], tx);
        const c11 = lerp(arr[this._soilIdx(x0, y1, z1)], arr[this._soilIdx(x1, y1, z1)], tx);
        return lerp(lerp(c00, c10, ty), lerp(c01, c11, ty), tz);
      };
      const hor = this.getHorizonInfo(depth);
      return { moisture: sampleField(s.moisture), nutrients: sampleField(s.nutrients), horizon: hor.code, horizonName: hor.name, resistance: hor.resistance };
    }

    sampleSoilGradient(x, y, z) {
      const eps = 0.45;
      const px = this.sampleSoil(x + eps, y, z), nx = this.sampleSoil(x - eps, y, z);
      const py = this.sampleSoil(x, y + eps * 0.5, z), ny = this.sampleSoil(x, y - eps * 0.5, z);
      const pz = this.sampleSoil(x, y, z + eps), nz = this.sampleSoil(x, y, z - eps);
      return {
        moistGradX: (px.moisture - nx.moisture) / (2 * eps), moistGradY: (py.moisture - ny.moisture) / eps, moistGradZ: (pz.moisture - nz.moisture) / (2 * eps),
        nutrGradX: (px.nutrients - nx.nutrients) / (2 * eps), nutrGradY: (py.nutrients - ny.nutrients) / eps, nutrGradZ: (pz.nutrients - nz.nutrients) / (2 * eps)
      };
    }

    extractFromSoil(x, y, z, waterAmt, nutrAmt) {
      const s = this.soil;
      const ix = clamp(Math.floor(((x - s.minX) / (s.maxX - s.minX)) * s.nx), 0, s.nx - 1);
      const iz = clamp(Math.floor(((z - s.minZ) / (s.maxZ - s.minZ)) * s.nz), 0, s.nz - 1);
      const iy = clamp(Math.floor((Math.max(0, -y) / s.maxDepth) * s.ny), 0, s.ny - 1);
      const idx = this._soilIdx(ix, iy, iz);
      const wt = Math.min(Math.max(0, s.moisture[idx] - 0.08), waterAmt);
      const nt = Math.min(Math.max(0, s.nutrients[idx] - 0.06), nutrAmt);
      s.moisture[idx] -= wt; s.nutrients[idx] -= nt;
      return { waterTaken: wt, nutrientTaken: nt };
    }

    addWater(wx, wz, amount) {
      const s = this.soil, amt = amount || 0.35;
      for (let iz = 0; iz < s.nz; iz++) {
        const cz = s.minZ + ((iz + 0.5) / s.nz) * (s.maxZ - s.minZ);
        for (let ix = 0; ix < s.nx; ix++) {
          const cx = s.minX + ((ix + 0.5) / s.nx) * (s.maxX - s.minX);
          const falloff = Math.exp(-((cx - wx) * (cx - wx) + (cz - wz) * (cz - wz)) / 2.8);
          if (falloff < 0.05) continue;
          for (let iy = 0; iy < Math.min(6, s.ny); iy++) {
            const idx = this._soilIdx(ix, iy, iz);
            s.moisture[idx] = clamp(s.moisture[idx] + amt * falloff * (1 - iy * 0.14), 0, 1);
          }
        }
      }
      s.version++;
    }

    addLitter(wx, wz, amount) {
      const s = this.soil;
      const ix = clamp(Math.floor(((wx - s.minX) / (s.maxX - s.minX)) * s.nx), 0, s.nx - 1);
      const iz = clamp(Math.floor(((wz - s.minZ) / (s.maxZ - s.minZ)) * s.nz), 0, s.nz - 1);
      const i2 = iz * s.nx + ix;
      s.litter[i2] = clamp(s.litter[i2] + (amount || 0.02), 0, 1);
    }

    updateSoil(dtDays) {
      const s = this.soil, dt = Math.min(2.5, dtDays);
      const evap = (0.012 + Math.max(0, this.temperatureC - 10) * 0.0012) * this.effectiveSun * dt;
      const rainIn = this.rainRate * 0.095 * dt, fertTarget = this.controls.soilFertility;
      const nx = s.nx, ny = s.ny, nz = s.nz, M = s.moisture, N = s.nutrients, scratch = this._soilScratchM;
      for (let iz = 0; iz < nz; iz++) {
        for (let ix = 0; ix < nx; ix++) {
          const i2 = iz * nx + ix, lit = s.litter[i2], topIdx = this._soilIdx(ix, 0, iz);
          M[topIdx] = clamp(M[topIdx] + rainIn - evap * (1 - lit * 0.45), 0.08, 1.0);
          if (lit > 0.01) {
            const decay = lit * 0.008 * (0.4 + M[topIdx]) * dt;
            s.litter[i2] = Math.max(0, lit - decay);
            N[topIdx] = clamp(N[topIdx] + decay * 0.45, 0, 1);
            N[this._soilIdx(ix, 1, iz)] = clamp(N[this._soilIdx(ix, 1, iz)] + decay * 0.55, 0, 1);
          }
          const botIdx = this._soilIdx(ix, ny - 1, iz);
          M[botIdx] = lerp(M[botIdx], clamp(0.86 + this.controls.rainLevel * 0.08, 0.65, 0.98), 0.08 * dt);
        }
      }
      const diffK = clamp(0.055 * dt, 0, 0.16), percK = clamp(0.045 * dt, 0, 0.14);
      for (let iy = 0; iy < ny; iy++) {
        for (let iz = 0; iz < nz; iz++) {
          for (let ix = 0; ix < nx; ix++) {
            const idx = this._soilIdx(ix, iy, iz);
            let m = M[idx];
            const mUp = iy > 0 ? M[this._soilIdx(ix, iy - 1, iz)] : m;
            const mDn = iy < ny - 1 ? M[this._soilIdx(ix, iy + 1, iz)] : m;
            const mL = ix > 0 ? M[this._soilIdx(ix - 1, iy, iz)] : m;
            const mR = ix < nx - 1 ? M[this._soilIdx(ix + 1, iy, iz)] : m;
            const mB = iz > 0 ? M[this._soilIdx(ix, iy, iz - 1)] : m;
            const mF = iz < nz - 1 ? M[this._soilIdx(ix, iy, iz + 1)] : m;
            scratch[idx] = clamp(m + (((mUp + mDn + mL + mR + mB + mF) / 6) - m) * diffK + (mUp - m) * percK, 0.08, 1.0);
            const depthFrac = iy / ny;
            const natN = (depthFrac < 0.25 ? 0.80 : depthFrac < 0.6 ? 0.52 : 0.28) * fertTarget;
            N[idx] = clamp(lerp(N[idx], natN, 0.008 * dt), 0.05, 1.0);
          }
        }
      }
      M.set(scratch); s.version++;
    }

    computeLightField(nodes, bounds) {
      const L = this.light, nx = L.nx, ny = L.ny, nz = L.nz;
      const pad = Math.max(0.4, (bounds.maxY || 1) * 0.12);
      L.minX = Math.min(-0.5, bounds.minX - pad); L.maxX = Math.max(0.5, bounds.maxX + pad);
      L.minY = 0; L.maxY = Math.max(0.6, bounds.maxY + pad);
      L.minZ = Math.min(-0.5, bounds.minZ - pad); L.maxZ = Math.max(0.5, bounds.maxZ + pad);
      const shade = L.shadeDensity, grid = L.grid;
      shade.fill(0);
      const spanX = L.maxX - L.minX, spanY = L.maxY - L.minY, spanZ = L.maxZ - L.minZ;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        if (!n.alive || !n.leaves || n.leaves.length === 0) continue;
        let area = 0;
        for (let j = 0; j < n.leaves.length; j++) if (n.leaves[j].attached && n.leaves[j].maturity > 0.1) area += n.leaves[j].maturity * 0.24;
        if (area <= 0) continue;
        const ix = clamp(Math.floor(((n.x - L.minX) / spanX) * nx), 0, nx - 1);
        const iy = clamp(Math.floor(((n.y - L.minY) / spanY) * ny), 0, ny - 1);
        const iz = clamp(Math.floor(((n.z - L.minZ) / spanZ) * nz), 0, nz - 1);
        const idx = (iy * nz + iz) * nx + ix;
        shade[idx] = Math.min(3.5, shade[idx] + area);
      }
      const sy = Math.max(0.35, this.sunDirY);
      const stepX = (this.sunDirX / sy) * (spanY / ny) / (spanX / nx);
      const stepZ = (this.sunDirZ / sy) * (spanY / ny) / (spanZ / nz);
      for (let iy = ny - 1; iy >= 0; iy--) {
        for (let iz = 0; iz < nz; iz++) {
          for (let ix = 0; ix < nx; ix++) {
            const idx = (iy * nz + iz) * nx + ix;
            let direct = 1.0, diffuse = 1.0;
            if (iy < ny - 1) {
              const upIdx = ((iy + 1) * nz + iz) * nx + ix;
              diffuse = grid[upIdx] * Math.exp(-0.377 * shade[upIdx]);
              const rx = clamp(Math.round(ix + stepX), 0, nx - 1);
              const rz = clamp(Math.round(iz + stepZ), 0, nz - 1);
              const sunIdx = ((iy + 1) * nz + rz) * nx + rx;
              direct = grid[sunIdx] * Math.exp(-0.58 * shade[sunIdx]);
            }
            grid[idx] = clamp(direct * 0.68 + diffuse * 0.32, 0.04, 1.0);
          }
        }
      }
    }

    sampleLight(x, y, z) {
      const L = this.light, nx = L.nx, ny = L.ny, nz = L.nz;
      const ix = clamp(Math.floor(((x - L.minX) / (L.maxX - L.minX)) * nx), 0, nx - 1);
      const iy = clamp(Math.floor(((y - L.minY) / (L.maxY - L.minY)) * ny), 0, ny - 1);
      const iz = clamp(Math.floor(((z - L.minZ) / (L.maxZ - L.minZ)) * nz), 0, nz - 1);
      const idx = (iy * nz + iz) * nx + ix;
      return {
        intensity: L.grid[idx],
        gradX: (L.grid[(iy * nz + iz) * nx + Math.min(nx - 1, ix + 1)] - L.grid[(iy * nz + iz) * nx + Math.max(0, ix - 1)]) * 0.5,
        gradY: (L.grid[(Math.min(ny - 1, iy + 1) * nz + iz) * nx + ix] - L.grid[(Math.max(0, iy - 1) * nz + iz) * nx + ix]) * 0.5,
        gradZ: (L.grid[(iy * nz + Math.min(nz - 1, iz + 1)) * nx + ix] - L.grid[(iy * nz + Math.max(0, iz - 1)) * nx + ix]) * 0.5
      };
    }
  }

  TreeSim.Environment3D = Environment3D;
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== simulation3d.js ===== */
(function(global) {
  'use strict';
  const TreeSim = global.TreeSim = global.TreeSim || {};
  const GOLDEN_ANGLE = 2.39996323;
  const MAX_NODES = 720, MAX_ROOTS = 280, MAX_FALLING = 220;
  const STAGE_NAMES = ['Semente', 'Germinação', 'Broto', 'Plântula', 'Muda Jovem', 'Árvore Jovem', 'Árvore Madura'];
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function norm3(x, y, z) { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; }
  function cross3(ax, ay, az, bx, by, bz) { return [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx]; }

  class TreeSimulation3D {
    constructor(speciesId, seed) { this.reset(speciesId || 'oak', seed || 4219); }

    reset(speciesId, seed) {
      this.species = TreeSim.getSpecies(speciesId || 'oak');
      this.seedNumber = seed || 4219;
      this.rng = TreeSim.createRng(this.seedNumber * 9973 + 31);
      this.env = new TreeSim.Environment3D(this.seedNumber);
      this.stageIndex = 0; this.stageName = STAGE_NAMES[0];
      const sd = this.species.seed;
      this.seedObj = { x: 0, y: -(sd.depthM || 0.032), z: 0, swelling: 0, crack: 0, energy: sd.initialEnergy || 12, maxEnergy: sd.initialEnergy || 12, depleted: 0, visible: true };
      this.cotyledons = []; this.nodes = []; this.roots = []; this.annualRings = []; this.fallingParticles = [];
      this._phylloIndex = 0; this._lightAccum = 99;
      this._radicleSpawned = false; this._hypocotylSpawned = false; this._cotyledonsSpawned = false; this._epicotylSpawned = false;
      this.meshVersion = 1;
      this.metrics = { heightM: 0, canopyWidthM: 0, trunkDiameterCm: 0, rootDepthM: sd.depthM || 0.032, rootSpreadM: 0.02, leafCount: 0, flowerCount: 0, fruitCount: 0, branchCount: 0, rootCount: 0, waterLevel: 0.78, nutrientLevel: 0.78, waterStress: 0, chlorophyllRatio: 1.0, totalBiomassKg: 0.004, dormancy: 0, bloomProgress: 0 };
    }

    _getMatureDay() {
      const fol = this.species.foliage;
      if (fol.stage6TargetDoy != null) return 5475 + fol.stage6TargetDoy;
      if (fol.bloomBeforeLeaves) return 5492;
      return 5580;
    }

    _createBranchNode(parentId, order, bx, by, bz, dx, dy, dz, targetLen, radius) {
      const id = this.nodes.length, d = norm3(dx, dy, dz), len = Math.min(targetLen, 0.014);
      const parent = parentId !== null ? this.nodes[parentId] : null;
      const node = { id, parentId, children: [], order, depth: parent ? parent.depth + 1 : 0, baseX: bx, baseY: by, baseZ: bz, x: bx + d[0] * len, y: by + d[1] * len, z: bz + d[2] * len, dx: d[0], dy: d[1], dz: d[2], length: len, targetLength: targetLen, radius, baseRadius: radius * 1.12, birthDay: this.env.day, ageDays: 0, lignification: 0, light: 0.9, auxin: 0.6, alive: true, isHypocotyl: false, lowLightDays: 0, budActive: true, lateralSpawned: 0, azim: this._phylloIndex++ * GOLDEN_ANGLE, leaves: [], cauliClusters: [] };
      this.nodes.push(node);
      if (parent) parent.children.push(id);
      this.meshVersion++;
      return node;
    }

    _createRootNode(parentId, order, bx, by, bz, dx, dy, dz, targetLen, radius) {
      const id = this.roots.length, d = norm3(dx, dy, dz), len = Math.min(targetLen, 0.012);
      const parent = parentId !== null ? this.roots[parentId] : null;
      const rNode = { id, parentId, children: [], order, depth: parent ? parent.depth + 1 : 0, baseX: bx, baseY: by, baseZ: bz, x: bx + d[0] * len, y: by + d[1] * len, z: bz + d[2] * len, dx: d[0], dy: d[1], dz: d[2], length: len, targetLength: targetLen, radius, baseRadius: radius * 1.12, ageDays: 0, moistureSample: 0.65, nutrientSample: 0.7, alive: true, activeTip: true, hasRootHairs: true, lateralSpawned: 0 };
      this.roots.push(rNode);
      if (parent) parent.children.push(id);
      this.meshVersion++;
      return rNode;
    }

    _countOrderChain(node) {
      let c = 1, cur = node;
      while (cur && cur.parentId !== null) {
        const p = this.nodes[cur.parentId];
        if (!p || p.order !== node.order) break;
        c++; cur = p;
      }
      return c;
    }

    canBearFoliage(node) {
      if (!node || !node.alive || node.isHypocotyl) return false;
      const day = this.env.day, isPine = this.species.id === 'pine' || !!this.species.architecture.whorlBranching;
      if (day > 180) {
        if (isPine) {
          if (node.order === 0) return node.children.length === 0 && node.ageDays < 180 && this.metrics.heightM < 5.0;
          if (node.order === 1) return node.children.length === 0 && node.radius < 0.045;
          return node.radius < 0.040 || node.children.length === 0;
        }
        if (node.order === 0) return node.ageDays < 280 && node.radius < 0.022 && this.stageIndex <= 4;
        if (node.order === 1) return node.children.length === 0 && node.radius < 0.030;
        return node.radius < 0.042 || node.children.length === 0;
      }
      return node.radius < 0.020;
    }

    _attachLeavesToNode(node) {
      if (!this.canBearFoliage(node)) { if (node.leaves.length > 0) { node.leaves.length = 0; this.meshVersion++; } return; }
      if (node.leaves.length > 0) return;
      const fol = this.species.foliage, isPine = this.species.id === 'pine', isSeedling = this.env.day < 90;
      const count = isSeedling ? 2 : isPine ? 4 : (node.order >= 3 ? 4 : 3);
      const baseSize = fol.leafSizeM || 0.12, sizeScale = isSeedling ? 0.42 : 1.0;
      for (let i = 0; i < count; i++) {
        node.leaves.push({
          t: isSeedling ? 0.55 + i * 0.35 : 0.35 + (i / Math.max(1, count - 1)) * 0.62,
          azim: node.azim + i * GOLDEN_ANGLE + this.rng.range(-0.3, 0.3),
          spread: isSeedling ? 0.015 : (isPine ? 0.14 : 0.18 + this.rng() * 0.16),
          sizeM: baseSize * sizeScale * this.rng.range(0.84, 1.18),
          maturity: isSeedling ? 0.25 : 0.45, chlorophyll: 1.0, anthocyanin: 0.0, attached: true,
          tile: Math.floor(this.rng() * 3), rot: (this.rng() - 0.5) * 0.9, phase: this.rng() * 6.28,
          hasFlower: false, flowerProgress: 0, hasFruit: false, fruitProgress: 0
        });
      }
      this.meshVersion++;
    }

    step(dtDays, dtRealSec) {
      if (dtRealSec > 0) {
        this.env.step(0, dtRealSec);
        this._stepRealtimeParticles(dtRealSec);
      }
      if (dtDays <= 0) return;
      const isFast = dtDays > 2.0;
      let remaining = dtDays, guard = 0;
      while (remaining > 1e-6 && guard < 60) {
        const maxSub = this.env.day < 45 ? 0.5 : (this.env.day < 365 ? 1.5 : 3.0);
        const dt = Math.min(remaining, maxSub);
        this._stepBio(dt, isFast);
        remaining -= dt; guard++;
      }
    }

    stepPhenologyOnly(dtDays) {
      if (dtDays <= 0) return;
      let rem = dtDays;
      while (rem > 0) {
        const dt = Math.min(rem, 2.0);
        this.env.step(dt, 0);
        this._stepPhenology(dt, this.env.day, this.env.dayOfYear, this.env.day / 365, true);
        rem -= dt;
      }
      this._updateMetricsAndStage(this.env.day);
      this.meshVersion++;
    }

    _stepBio(dt, isFast) {
      this.env.step(dt, 0);
      const day = this.env.day, doy = this.env.dayOfYear, ageYears = day / 365;
      this._stepEarlyStages(dt, day);
      this._lightAccum += dt;
      if (this._lightAccum >= (isFast ? 7.0 : 2.5) && this.nodes.length > 0) {
        this._lightAccum = 0;
        this.env.computeLightField(this.nodes, this.getBounds());
      }
      const phys = this._stepPhysiology(dt);
      this._stepPhenology(dt, day, doy, ageYears, isFast);
      if (day >= 5 && this.nodes.length > 0) {
        this._stepShootGrowth(dt, ageYears, phys);
        this._stepSelfPruning(dt, ageYears);
        this._stepPipeModel(dt, ageYears);
      }
      if (this.roots.length > 0) this._stepRootGrowth(dt, ageYears, phys);
      this._updateMetricsAndStage(day);
    }

    _stepEarlyStages(dt, day) {
      const sd = this.species.seed, soil = this.env.sampleSoil(0, this.seedObj.y, 0);
      const imbibDays = sd.imbibitionDays || 3.5;
      if (this.seedObj.swelling < 1) {
        this.seedObj.swelling = clamp(this.seedObj.swelling + ((0.65 + soil.moisture * 0.7) / imbibDays) * dt, 0, 1);
        this.meshVersion++;
      }
      if (this.seedObj.swelling > 0.55) this.seedObj.crack = clamp(this.seedObj.crack + (dt / Math.max(2, imbibDays)), 0, 1);
      if (!this._radicleSpawned && (day >= imbibDays || this.seedObj.swelling >= 0.92)) {
        this._radicleSpawned = true;
        this._createRootNode(null, 0, 0, this.seedObj.y - 0.006, 0, 0.03, -1.0, -0.02, 0.075, 0.0014);
      }
      if (!this._hypocotylSpawned && day >= imbibDays + 1.6) {
        this._hypocotylSpawned = true;
        const hyp = this._createBranchNode(null, 0, 0, this.seedObj.y + 0.005, 0, 0.04, 1.0, 0.02, (sd.depthM || 0.032) + 0.048, 0.0015);
        hyp.isHypocotyl = true;
      }
      if (this._hypocotylSpawned && !this._cotyledonsSpawned && this.nodes.length > 0) {
        const hyp = this.nodes[0];
        if (hyp.y >= 0.015 || day >= 10.5) {
          this._cotyledonsSpawned = true;
          const cotSize = 0.016 + (sd.widthM || 0.014) * 0.45;
          this.cotyledons = [
            { side: -1, x: hyp.x, y: hyp.y, z: hyp.z, openProgress: 0.08, sizeM: cotSize, health: 1.0, alive: true },
            { side: 1, x: hyp.x, y: hyp.y, z: hyp.z, openProgress: 0.08, sizeM: cotSize, health: 1.0, alive: true }
          ];
          this.meshVersion++;
        }
      }
      if (this._cotyledonsSpawned && this.nodes.length > 0) {
        const hyp = this.nodes[0];
        for (let i = 0; i < this.cotyledons.length; i++) {
          const c = this.cotyledons[i];
          if (!c.alive) continue;
          c.x = hyp.x; c.y = hyp.y; c.z = hyp.z;
          c.openProgress = clamp(c.openProgress + dt * 0.14, 0, 1);
          if (day > 55) { c.health = clamp(c.health - dt * 0.018, 0, 1); if (c.health <= 0.02) { c.alive = false; this.meshVersion++; } }
        }
        if (!this._epicotylSpawned && (hyp.y >= 0.032 || day >= 11.5)) {
          this._epicotylSpawned = true; hyp.budActive = false;
          const epi = this._createBranchNode(0, 0, hyp.x, hyp.y, hyp.z, 0.02, 1.0, -0.02, 0.042, 0.0013);
          this._attachLeavesToNode(epi);
        }
      }
      if (day > 12) {
        this.seedObj.depleted = clamp((day - 12) / 95, 0, 1);
        if (day > 180) this.seedObj.visible = false;
      }
    }

    _stepPhysiology(dt) {
      const m = this.metrics, env = this.env;
      let sumM = 0, sumN = 0, tipCount = 0;
      for (let i = 0; i < this.roots.length; i++) {
        const r = this.roots[i];
        if (r.alive && (r.activeTip || r.hasRootHairs || r.children.length === 0)) {
          const s = env.sampleSoil(r.x, r.y, r.z);
          sumM += s.moisture; sumN += s.nutrients; tipCount++;
          if (i % 3 === 0) env.extractFromSoil(r.x, r.y, r.z, 0.0012 * dt, 0.0006 * dt);
        }
      }
      if (tipCount === 0) { const s0 = env.sampleSoil(0, this.seedObj.y, 0); sumM = s0.moisture; sumN = s0.nutrients; tipCount = 1; }
      m.waterLevel = lerp(m.waterLevel, clamp((sumM / tipCount) * 1.15, 0.05, 1.0), clamp(dt * 0.25, 0, 1));
      m.nutrientLevel = lerp(m.nutrientLevel, clamp((sumN / tipCount) * 1.12, 0.05, 1.0), clamp(dt * 0.18, 0, 1));
      const tempFactor = clamp(1 - Math.pow((env.temperatureC - 22) / 21, 2), 0.08, 1.05);
      const dormancy = !this.species.evergreen && env.seasonIndex === 3 ? 0.85 : 0.0;
      m.dormancy = dormancy;
      const rootShare = clamp(0.32 + (1 - m.waterLevel) * 0.34 + (1 - m.nutrientLevel) * 0.22, 0.22, 0.75);
      const growthVigor = clamp((0.35 + (m.waterLevel * 0.45 + m.nutrientLevel * 0.35)) * tempFactor * (1 - dormancy), 0.02, 1.35);
      return { rootShare, growthVigor };
    }

    _stepPhenology(dt, day, doy, ageYears, isFast) {
      const sp = this.species, fol = sp.foliage, evergreen = !!sp.evergreen;
      const mature = ageYears >= (fol.matureAgeYears || 4.0);
      const budDay = fol.budbreakDay || 12, bloomStart = fol.bloomStartDay || 10, bloomEnd = bloomStart + (fol.bloomDurationDays || 24);
      const senStart = fol.senescenceStartDay || 195, dropEnd = fol.leafDropEndDay || 268;
      const fruitStart = fol.fruitStartDay || 120, fruitDrop = fol.fruitDropDay || 225;
      const inBloom = mature && doy >= bloomStart && doy <= bloomEnd;
      const inFruit = mature && doy >= fruitStart && doy <= fruitDrop;
      const inAutumn = !evergreen && doy >= senStart && doy <= dropEnd;
      const inWinter = !evergreen && (doy > dropEnd || doy < budDay);
      const inLeafSeason = evergreen || (doy >= (fol.bloomBeforeLeaves && mature ? bloomStart + (fol.bloomDurationDays || 22) * 0.78 : budDay) && doy <= dropEnd);

      if (fol.cauliflory && mature) {
        for (let i = 0; i < this.nodes.length; i++) {
          const n = this.nodes[i];
          if (!n.alive || n.order > 1 || n.y < 0.32 || n.radius < 0.012) continue;
          if (n.cauliClusters.length === 0) {
            const cnt = n.order === 0 ? 5 : 4;
            for (let k = 0; k < cnt; k++) {
              n.cauliClusters.push({ t: 0.12 + (k / cnt) * 0.78 + this.rng.range(-0.06, 0.06), azim: k * GOLDEN_ANGLE + n.id * 1.1 + this.rng.range(-0.4, 0.4), hasFlower: false, flowerProgress: 0, hasFruit: false, fruitProgress: 0 });
            }
            this.meshVersion++;
          }
          for (let k = 0; k < n.cauliClusters.length; k++) {
            const cl = n.cauliClusters[k];
            if (inBloom) { cl.hasFlower = true; cl.flowerProgress = clamp(cl.flowerProgress + dt * 0.14, 0, 1); cl.hasFruit = false; cl.fruitProgress = 0; }
            else if (inFruit) { cl.hasFlower = false; cl.flowerProgress = 0; cl.hasFruit = true; cl.fruitProgress = clamp(cl.fruitProgress + dt * 0.055, 0, 1); }
            else { cl.hasFlower = false; cl.flowerProgress = 0; cl.hasFruit = false; cl.fruitProgress = 0; }
          }
        }
      }

      const isOrchard = sp.category === 'fruit' && !fol.cauliflory;
      const fruitChance = isOrchard ? 0.36 : 0.10;
      const bloomChance = (fol.bloomBeforeLeaves || sp.id === 'flamboyant') ? 0.82 : isOrchard ? 0.45 : 0.16;

      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        if (!n.alive) continue;
        if (!this.canBearFoliage(n)) { if (n.leaves.length > 0) { n.leaves.length = 0; this.meshVersion++; } continue; }
        if (n.leaves.length === 0 && (inLeafSeason || inBloom)) this._attachLeavesToNode(n);
        for (let j = 0; j < n.leaves.length; j++) {
          const lf = n.leaves[j];
          if (inLeafSeason && !inWinter) {
            if (!lf.attached && !inAutumn) { lf.attached = true; lf.maturity = 0.08; lf.chlorophyll = 1.0; }
            if (lf.attached && !inAutumn) { lf.maturity = clamp(lf.maturity + dt * 0.065, 0, 1); lf.chlorophyll = clamp(lf.chlorophyll + dt * 0.08, 0, 1); }
          }
          if (inAutumn && lf.attached) {
            const prog = clamp((doy - senStart) / Math.max(1, dropEnd - senStart), 0, 1);
            lf.chlorophyll = lerp(lf.chlorophyll, clamp(1 - prog * 1.25 - (n.light - 0.5) * 0.25, 0, 1), clamp(dt * 0.14, 0, 1));
            if (this.rng() < (prog > 0.35 ? (prog - 0.30) * 0.055 * dt : 0)) {
              lf.attached = false;
              this.env.addLitter(n.x, n.z, 0.035);
            }
          } else if (inWinter && lf.attached) {
            lf.attached = false;
          }
          if (inBloom && !fol.cauliflory) {
            if (!lf.hasFlower && ((n.id * 17 + j * 31) % 100) / 100 < bloomChance) { lf.hasFlower = true; lf.flowerProgress = 0.12; }
            if (lf.hasFlower) lf.flowerProgress = clamp(lf.flowerProgress + dt * 0.12, 0, 1);
          } else { lf.hasFlower = false; lf.flowerProgress = 0; }
          if (inFruit && !fol.cauliflory && n.light > 0.28) {
            if (!lf.hasFruit && ((n.id * 13 + j * 29) % 100) / 100 < fruitChance) { lf.hasFruit = true; lf.fruitProgress = 0.12; }
            if (lf.hasFruit) lf.fruitProgress = clamp(lf.fruitProgress + dt * 0.045, 0, 1);
          } else { lf.hasFruit = false; lf.fruitProgress = 0; }
        }
      }
      if (!isFast) this.meshVersion++;
    }

    _getEffMaxHeight() {
      const arch = this.species.architecture, rawH = arch.maxHeightM || 12;
      if (arch.whorlBranching) return clamp(rawH * 0.62, 10.0, 12.2);
      if (this.species.category === 'fruit') return clamp(rawH * 0.68, 4.2, 8.2);
      return clamp(rawH * 0.70, 7.5, 11.8);
    }
    _getCrownBreakHeight() {
      const arch = this.species.architecture, effH = this._getEffMaxHeight();
      if (arch.whorlBranching) return effH;
      if (arch.umbrellaCrown) return clamp(effH * 0.22, 1.4, 1.9);
      if (arch.weeping) return clamp(effH * 0.20, 1.4, 2.0);
      if (this.species.category === 'fruit') return clamp(effH * 0.18, 0.72, 1.25);
      return clamp(effH * 0.19, 1.2, 1.85);
    }
    _getMaxCrownRadius() {
      const arch = this.species.architecture, effH = this._getEffMaxHeight();
      if (arch.whorlBranching) return effH * 0.40;
      if (arch.umbrellaCrown) return effH * 0.64;
      if (arch.weeping) return effH * 0.50;
      if (this.species.category === 'fruit') return effH * 0.48;
      return effH * 0.50;
    }

    _internodeLen3D(order, ageYears, heightRatio) {
      const arch = this.species.architecture, hScale = clamp(this._getEffMaxHeight() / 9.0, 0.68, 1.25);
      const mat = clamp(Math.pow(clamp(ageYears / 9.0, 0, 1), 1.02) * 0.76 + heightRatio * 0.24, 0, 1);
      const mult = order === 0 ? (arch.whorlBranching ? 1.12 : 1.18) : order === 1 ? 1.36 : order === 2 ? 1.12 : 0.88;
      const base = lerp(arch.internodeBaseM || 0.036, (arch.internodeMatureM || 0.36) * mult * hScale, mat);
      const ordMul = order === 0 ? 1.0 : order === 1 ? 0.92 : order === 2 ? 0.78 : order === 3 ? 0.64 : 0.52;
      return clamp(base * ordMul * this.rng.range(0.86, 1.14), 0.028, 0.92);
    }

    _stepShootGrowth(dt, ageYears, phys) {
      const arch = this.species.architecture, vigor = phys.growthVigor * (arch.growthRate || 1.0);
      if (vigor <= 0.03) return;
      const heightRatio = clamp(this.metrics.heightM / (arch.maxHeightM || 14), 0, 1);
      const maxAllowedOrder = ageYears < 0.35 ? 0 : ageYears < 1.15 ? 1 : ageYears < 2.8 ? 2 : ageYears < 5.5 ? 3 : Math.min(4, arch.maxOrder || 4);
      let grewAny = false;
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        if (!n.alive) continue;
        n.ageDays += dt; n.lignification = clamp(n.ageDays / 240, 0, 1);
        if (n.parentId !== null) { const p = this.nodes[n.parentId]; n.baseX = p.x; n.baseY = p.y; n.baseZ = p.z; }
        if (n.length < n.targetLength) { n.length = Math.min(n.targetLength, n.length + (n.isHypocotyl ? 0.016 : 0.014 + 0.028 * vigor) * dt); grewAny = true; }
        n.x = n.baseX + n.dx * n.length; n.y = n.baseY + n.dy * n.length; n.z = n.baseZ + n.dz * n.length;
      }
      const ageNodeCap = Math.min(MAX_NODES, Math.round(8 + Math.pow(ageYears, 0.92) * 52));
      if (this.nodes.length >= ageNodeCap) { if (grewAny) this.meshVersion++; return; }

      const effMaxH = this._getEffMaxHeight(), maxHeightForAge = Math.max(0.24, effMaxH * (0.04 + 0.96 * clamp(Math.pow(ageYears / 11.5, 0.88), 0.025, 1.0)));
      const spawnRate = clamp(vigor * (ageYears < 1 ? 0.075 : 0.058) * dt, 0, 0.45);
      const currentCount = this.nodes.length, crownBreakH = this._getCrownBreakHeight(), maxCrownR = this._getMaxCrownRadius();

      for (let i = 0; i < currentCount; i++) {
        if (this.nodes.length >= ageNodeCap) break;
        const n = this.nodes[i];
        if (!n.alive || n.isHypocotyl || n.order !== 0 || !n.budActive || n.length < n.targetLength * 0.82) continue;
        if (!arch.whorlBranching && n.y >= crownBreakH && maxAllowedOrder >= 1) { this._forkCrownBreak3D(n, ageYears, heightRatio); grewAny = true; continue; }
        if (n.y < maxHeightForAge && n.y < effMaxH * 0.92 && (!arch.whorlBranching || n.y < effMaxH * 0.86) && this.rng() < spawnRate * 1.55) {
          this._extendApical3D(n, ageYears, heightRatio, maxAllowedOrder); grewAny = true;
        }
      }
      for (let i = 0; i < currentCount; i++) {
        if (this.nodes.length >= ageNodeCap) break;
        const n = this.nodes[i];
        if (!n.alive || n.isHypocotyl || (n.order !== 1 && n.order !== 2) || !n.budActive || n.length < n.targetLength * 0.84) continue;
        const radDist = Math.hypot(n.x, n.z), chainLen = this._countOrderChain(n);
        const maxChain = arch.whorlBranching ? (n.order === 1 ? 5 : 3) : (n.order === 1 ? 5 : 4);
        if (chainLen >= maxChain && !arch.weeping) {
          n.budActive = false;
          if (n.order < maxAllowedOrder && this.nodes.length < MAX_NODES - 3) { this._spawnLateral3D(n, ageYears, heightRatio); this._spawnLateral3D(n, ageYears, heightRatio); grewAny = true; }
          continue;
        }
        if (n.y < Math.min(effMaxH * 0.92, maxHeightForAge * 1.08) && radDist < maxCrownR * 0.90 && !(arch.weeping && n.order >= 2 && n.y < 1.15 && n.dy < 0) && this.rng() < spawnRate * 1.45) {
          this._extendApical3D(n, ageYears, heightRatio, maxAllowedOrder); grewAny = true;
        }
      }
      for (let i = 0; i < currentCount; i++) {
        if (this.nodes.length >= ageNodeCap) break;
        const n = this.nodes[i];
        if (!n.alive || n.isHypocotyl || n.length < n.targetLength * 0.85) continue;
        const radDist = Math.hypot(n.x, n.z);
        if (n.order >= 3 && n.budActive && n.y < effMaxH * 0.96 && radDist < maxCrownR * 0.98 && this.rng() < spawnRate * 0.95) {
          this._extendApical3D(n, ageYears, heightRatio, maxAllowedOrder); grewAny = true;
        }
        if (n.order < maxAllowedOrder && n.depth >= 2 && n.light > 0.16 && radDist < maxCrownR * 0.96) {
          const maxLat = arch.whorlBranching ? (n.order === 0 ? (n.depth >= 3 && (n.depth % 2 === 1 || n.y >= effMaxH * 0.35) ? 5 : 0) : (n.order === 1 ? 2 : 1)) : (n.order === 0 ? (ageYears > 1.2 ? 2 : 1) : (n.order <= 2 ? 3 : 2));
          const minH = n.order === 0 ? (arch.whorlBranching ? (ageYears > 5.5 ? Math.max(2.2, effMaxH * 0.42) : 0.55) : crownBreakH * 0.90) : 0.22;
          if (n.lateralSpawned < maxLat && n.y >= minH && this.rng() < spawnRate * 0.56) {
            this._spawnLateral3D(n, ageYears, heightRatio); grewAny = true;
          }
        }
      }
      if (grewAny) this.meshVersion++;
    }

    _forkCrownBreak3D(p, ageYears, heightRatio) {
      const arch = this.species.architecture; p.budActive = false;
      const forkN = (arch.umbrellaCrown || this.species.id === 'oak' || this.species.id === 'apple' || this.species.id === 'mango') ? 4 : 3;
      const baseAz = p.azim + this.rng() * Math.PI * 2;
      const tiltMin = arch.umbrellaCrown ? 42 : 28, tiltMax = arch.umbrellaCrown ? 54 : 40;
      for (let k = 0; k < forkN && this.nodes.length < MAX_NODES - 2; k++) {
        const az = baseAz + (k / forkN) * Math.PI * 2 + this.rng.range(-0.22, 0.22);
        const tilt = (this.rng.range(tiltMin, tiltMax) * Math.PI) / 180;
        const limb = this._createBranchNode(p.id, 1, p.x, p.y, p.z, Math.cos(az) * Math.sin(tilt), Math.cos(tilt), Math.sin(az) * Math.sin(tilt), this._internodeLen3D(1, ageYears, heightRatio) * this.rng.range(0.95, 1.15), Math.max(0.002, p.radius * 0.78));
        limb.azim = az + GOLDEN_ANGLE; limb.isCrownScaffold = true; this._attachLeavesToNode(limb); p.lateralSpawned++;
      }
      if (!arch.umbrellaCrown && this.nodes.length < MAX_NODES - 2) {
        const az = baseAz + GOLDEN_ANGLE, tilt = (this.rng.range(12, 22) * Math.PI) / 180;
        const cLimb = this._createBranchNode(p.id, 1, p.x, p.y, p.z, Math.cos(az) * Math.sin(tilt), Math.cos(tilt), Math.sin(az) * Math.sin(tilt), this._internodeLen3D(1, ageYears, heightRatio) * 1.02, Math.max(0.002, p.radius * 0.74));
        cLimb.azim = az + GOLDEN_ANGLE * 2; cLimb.isCrownScaffold = true; this._attachLeavesToNode(cLimb);
      }
    }

    _extendApical3D(p, ageYears, heightRatio, maxAllowedOrder) {
      const arch = this.species.architecture, effH = this._getEffMaxHeight(); p.budActive = false;
      let dx = p.dx, dy = p.dy, dz = p.dz;
      const maxCrownR = this._getMaxCrownRadius(), horizLen = Math.hypot(p.x, p.z) || 1, radFrac = clamp(horizLen / maxCrownR, 0, 1.2);
      const outX = Math.hypot(p.x, p.z) > 0.08 ? p.x / horizLen : Math.cos(p.azim);
      const outZ = Math.hypot(p.x, p.z) > 0.08 ? p.z / horizLen : Math.sin(p.azim);
      const segLen = this._countOrderChain(p);

      if (p.order === 0) {
        if (arch.whorlBranching) { dx *= 0.2; dz *= 0.2; dy = Math.max(0.96, dy + 0.6); }
        else { dy += 0.65; dx -= p.x * 0.12; dz -= p.z * 0.12; }
      } else if (arch.whorlBranching) {
        if (p.order === 1 && segLen <= 3) { dx = lerp(dx, outX, 0.72); dz = lerp(dz, outZ, 0.72); dy = lerp(dy, 0.02 + segLen * 0.03, 0.72); }
        else { dx = lerp(dx, outX * 0.88, 0.55); dz = lerp(dz, outZ * 0.88, 0.55); dy = lerp(dy, 0.22, 0.62); }
      } else if (arch.weeping) {
        if (p.order === 1) { dx = lerp(dx, outX * 0.72, 0.28); dz = lerp(dz, outZ * 0.72, 0.28); dy = lerp(dy, segLen < 3 ? 0.58 : (radFrac > 0.70 ? -0.22 : 0.18), 0.36); }
        else { dx = lerp(dx, outX * 0.16, 0.45); dz = lerp(dz, outZ * 0.16, 0.45); dy = lerp(dy, -0.96, 0.72); }
      } else if (arch.umbrellaCrown) {
        const outW = radFrac > 0.75 ? 0.35 : 0.88;
        dx = lerp(dx, outX * outW, 0.28); dz = lerp(dz, outZ * outW, 0.28); dy = lerp(dy, (p.y / effH) > 0.54 ? 0.12 : 0.40, 0.38);
      } else {
        const curlAng = (p.id % 2 === 0 ? 1 : -1) * 0.18, cC = Math.cos(curlAng), sC = Math.sin(curlAng);
        const ndx = dx * cC - dz * sC, ndz = dx * sC + dz * cC; dx = ndx; dz = ndz;
        if (radFrac > 0.74) { dx -= outX * 0.16; dz -= outZ * 0.16; dy += 0.22; }
        else dy = lerp(dy, (p.y / effH) > 0.68 ? 0.18 : 0.48, 0.26) - (arch.droopFactor || 0.08) * 0.12 * p.order;
      }
      const tort = (arch.tortuosity || 0.14) * (p.order === 0 ? 0.30 : (arch.whorlBranching ? 0.40 : 1.0));
      dx += this.rng.range(-tort, tort); dy += this.rng.range(-tort * 0.28, tort * 0.32); dz += this.rng.range(-tort, tort);
      const child = this._createBranchNode(p.id, p.order, p.x, p.y, p.z, dx, dy, dz, this._internodeLen3D(p.order, ageYears, heightRatio), Math.max(0.001, p.radius * 0.88));
      child.azim = p.azim + GOLDEN_ANGLE; this._attachLeavesToNode(child);

      if (!arch.whorlBranching && p.order >= 1 && p.order < maxAllowedOrder && p.order <= 2 && segLen >= 2 && segLen % 2 === 0 && radFrac < 0.90 && this.nodes.length < MAX_NODES - 3 && this.rng() < 0.68) {
        const u = norm3(...cross3(dx, dy, dz, Math.abs(dy) < 0.9 ? 0 : 1, Math.abs(dy) < 0.9 ? 1 : 0, 0));
        const v = norm3(...cross3(dx, dy, dz, u[0], u[1], u[2]));
        const fAz = p.azim + GOLDEN_ANGLE;
        const sideX = Math.cos(fAz) * u[0] + Math.sin(fAz) * v[0], sideY = Math.cos(fAz) * u[1] + Math.sin(fAz) * v[1], sideZ = Math.cos(fAz) * u[2] + Math.sin(fAz) * v[2];
        const sister = this._createBranchNode(p.id, p.order + 1, p.x, p.y, p.z, dx * 0.65 + sideX * 0.72, arch.weeping && p.order >= 2 ? -0.55 : clamp(dy * 0.75 + sideY * 0.45 + 0.14, 0.14, 0.76), dz * 0.65 + sideZ * 0.72, this._internodeLen3D(p.order + 1, ageYears, heightRatio) * 1.02, Math.max(0.001, p.radius * 0.78));
        sister.azim = fAz + GOLDEN_ANGLE; this._attachLeavesToNode(sister);
      }
      if (arch.whorlBranching && p.order === 0 && p.lateralSpawned === 0 && (p.y >= effH * 0.72 || (p.y >= 0.55 && p.depth % 2 === 1 && this.nodes.length < MAX_NODES - 8))) {
        this._spawnLateral3D(p, ageYears, heightRatio);
      }
    }

    _spawnLateral3D(p, ageYears, heightRatio) {
      const arch = this.species.architecture, effH = this._getEffMaxHeight(), newOrd = Math.min(arch.maxOrder || 4, p.order + 1);
      const u = norm3(...cross3(p.dx, p.dy, p.dz, Math.abs(p.dy) < 0.9 ? 0 : 1, Math.abs(p.dy) < 0.9 ? 1 : 0, 0));
      const v = norm3(...cross3(p.dx, p.dy, p.dz, u[0], u[1], u[2]));
      if (arch.whorlBranching && p.order === 0) {
        const hFrac = clamp(p.y / effH, 0, 1), baseAz = p.azim + p.depth * 0.68;
        for (let k = 0; k < 5 && this.nodes.length < MAX_NODES - 2; k++) {
          const az = baseAz + (k / 5) * Math.PI * 2 + this.rng.range(-0.12, 0.12);
          const lat = this._createBranchNode(p.id, 1, p.x, p.y, p.z, Math.cos(az) * u[0] + Math.sin(az) * v[0], hFrac > 0.76 ? 0.14 : 0.04, Math.cos(az) * u[2] + Math.sin(az) * v[2], this._internodeLen3D(1, ageYears, heightRatio) * this.rng.range(1.05, 1.28), Math.max(0.0018, p.radius * 0.56));
          lat.azim = az + GOLDEN_ANGLE; this._attachLeavesToNode(lat); p.lateralSpawned++;
        }
        if (hFrac >= 0.74 && this.nodes.length < MAX_NODES - 4) {
          for (let c = 0; c < 3; c++) {
            const az = baseAz + (c / 3) * Math.PI * 2 + 0.4;
            this._attachLeavesToNode(this._createBranchNode(p.id, 2, p.x, p.y, p.z, Math.cos(az) * 0.90, 0.24, Math.sin(az) * 0.90, this._internodeLen3D(2, ageYears, heightRatio) * 1.1, Math.max(0.0012, p.radius * 0.42)));
          }
        }
        return;
      }
      if (arch.whorlBranching && p.order >= 1) {
        const side = p.lateralSpawned % 2 === 0 ? 1 : -1;
        const lat = this._createBranchNode(p.id, newOrd, p.x, p.y, p.z, p.dx * 0.65 + u[0] * side * 0.72, clamp(p.dy + 0.14, 0.05, 0.28), p.dz * 0.65 + u[2] * side * 0.72, this._internodeLen3D(newOrd, ageYears, heightRatio) * 0.95, Math.max(0.0012, p.radius * 0.68));
        lat.azim = p.azim + GOLDEN_ANGLE; this._attachLeavesToNode(lat); p.lateralSpawned++; return;
      }
      const az = p.azim + (p.lateralSpawned + 1) * GOLDEN_ANGLE + this.rng.range(-0.24, 0.24);
      const rad = (clamp((arch.branchAngleDeg || 48) + this.rng.range(-8, 10), 34, 62) * Math.PI) / 180;
      let dx = p.dx * Math.cos(rad) + (Math.cos(az) * u[0] + Math.sin(az) * v[0]) * Math.sin(rad);
      let dy = p.dy * Math.cos(rad) + (Math.cos(az) * u[1] + Math.sin(az) * v[1]) * Math.sin(rad);
      let dz = p.dz * Math.cos(rad) + (Math.cos(az) * u[2] + Math.sin(az) * v[2]) * Math.sin(rad);
      if (arch.weeping && newOrd >= 2) {
        if (p.y < 1.2) return;
        const rLen = Math.hypot(p.x, p.z) || 1;
        dx = (p.x / rLen) * 0.44 + Math.cos(az) * 0.28; dz = (p.z / rLen) * 0.44 + Math.sin(az) * 0.28; dy = newOrd === 2 ? -0.35 : -0.92;
      } else if (arch.umbrellaCrown) dy = clamp(dy, 0.08, 0.44);
      else dy = clamp(dy, 0.14, 0.66);
      const lat = this._createBranchNode(p.id, newOrd, p.x, p.y, p.z, dx, dy, dz, this._internodeLen3D(newOrd, ageYears, heightRatio), Math.max(0.001, p.radius * 0.74));
      lat.azim = az + GOLDEN_ANGLE; this._attachLeavesToNode(lat); p.lateralSpawned++;
    }

    _stepSelfPruning(dt, ageYears) {
      if (ageYears < 2.2) return;
      const arch = this.species.architecture, thresh = arch.selfPruneLightThreshold || 0.16, treeH = this.metrics.heightM;
      for (let i = 1; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        if (!n.alive || n.order === 0 || n.isCrownScaffold) continue;
        const lowPineWhorl = arch.whorlBranching && n.order === 1 && ageYears > 5.0 && treeH > 6.2 && n.y < treeH * 0.50;
        const shadedInnerTwig = n.light < thresh * 0.65 && n.order >= 3 && n.ageDays > 420;
        if (lowPineWhorl || shadedInnerTwig) {
          n.lowLightDays += dt;
          if (n.lowLightDays > (lowPineWhorl ? 85 : 220)) {
            const stack = [n.id];
            while (stack.length > 0) {
              const cur = this.nodes[stack.pop()];
              if (!cur || !cur.alive) continue;
              cur.alive = false; cur.leaves.length = 0; cur.cauliClusters.length = 0;
              for (let c = 0; c < cur.children.length; c++) stack.push(cur.children[c]);
            }
            this.meshVersion++;
          }
        } else n.lowLightDays = Math.max(0, n.lowLightDays - dt * 0.5);
      }
    }

    _stepPipeModel(dt, ageYears) {
      const arch = this.species.architecture, exp = Math.max(2.38, arch.pipeExponent || 2.38);
      const effH = this._getEffMaxHeight(), maxTrunkR = clamp(effH * 0.024, 0.11, 0.27);
      const tipBase = 0.0022 + clamp(ageYears / 18, 0, 1) * 0.0068, growthRate = clamp(dt * 0.08, 0, 0.45);
      const treeH = Math.max(0.08, this.metrics.heightM);
      for (let i = this.nodes.length - 1; i >= 0; i--) {
        const n = this.nodes[i];
        if (!n.alive) continue;
        let sum = Math.pow(tipBase, exp);
        for (let c = 0; c < n.children.length; c++) { const ch = this.nodes[n.children[c]]; if (ch && ch.alive) sum += Math.pow(ch.baseRadius, exp); }
        let targetR = clamp(Math.pow(sum, 1 / exp), 0.0014, maxTrunkR);
        if (n.order === 0) targetR = Math.max(targetR, clamp(Math.pow(Math.max(0.04, treeH - Math.max(0, n.baseY)), 1.04) * (arch.whorlBranching ? 0.017 : 0.020), 0.0016, maxTrunkR));
        else if (n.order === 1) targetR = Math.max(targetR, clamp(Math.pow(Math.max(0.04, treeH - Math.max(0, n.baseY)), 1.0) * 0.010, 0.0014, maxTrunkR * 0.52));
        if (targetR > n.radius) n.radius = lerp(n.radius, targetR, growthRate);
        const flare = (n.order === 0 && n.depth === 0) ? (1.16 + (arch.buttressStrength || 0.38) * 0.44) : 1.03;
        n.baseRadius = clamp(n.radius * flare, 0.0014, maxTrunkR * 1.38);
      }
    }

    _stepRootGrowth(dt, ageYears, phys) {
      const rSpec = this.species.roots, vigor = phys.growthVigor * (0.65 + phys.rootShare * 0.9);
      if (vigor <= 0.02) return;
      const maxDepth = rSpec.maxDepthM || 4.8, maxSpread = (rSpec.maxSpreadM || 7.0) * 0.72;
      let grew = false;
      for (let i = 0; i < this.roots.length; i++) {
        const r = this.roots[i];
        if (!r.alive) continue;
        r.ageDays += dt; r.hasRootHairs = r.ageDays < 240 || r.children.length === 0;
        if (r.parentId !== null) { const p = this.roots[r.parentId]; r.baseX = p.x; r.baseY = p.y; r.baseZ = p.z; }
        if (r.length < r.targetLength) { r.length = Math.min(r.targetLength, r.length + (0.012 + 0.024 * vigor) * dt); grew = true; }
        r.x = r.baseX + r.dx * r.length; r.y = Math.min(-0.02, r.baseY + r.dy * r.length); r.z = r.baseZ + r.dz * r.length;
      }
      const ageRootCap = Math.min(MAX_ROOTS, Math.round(6 + Math.pow(ageYears, 0.9) * 24));
      if (this.roots.length < ageRootCap - 2) {
        const spawnProb = clamp(vigor * (ageYears < 1 ? 0.08 : 0.048) * dt, 0, 0.45), curLen = this.roots.length;
        for (let i = 0; i < curLen && this.roots.length < ageRootCap - 1; i++) {
          const r = this.roots[i];
          if (!r.alive || r.length < r.targetLength * 0.85) continue;
          const radialDist = Math.hypot(r.x, r.z);
          if (r.activeTip && -r.y < maxDepth && radialDist < maxSpread && this.rng() < spawnProb * (r.order === 0 ? 1.8 : 1.0)) {
            r.activeTip = false;
            const grad = this.env.sampleSoilGradient(r.x, r.y, r.z), hyd = rSpec.hydrotropism || 0.55;
            const grav = r.order === 0 ? (rSpec.gravitropism || 0.5) * 1.55 : 0.22;
            const dx = r.dx + (grad.moistGradX * hyd + grad.nutrGradX * 0.35) * 1.6 + this.rng.range(-0.22, 0.22);
            let dy = r.dy - grav + grad.moistGradY * hyd * 0.35 + this.rng.range(-0.14, 0.06);
            if (r.y > -0.15) dy = Math.min(dy, -0.35);
            const dz = r.dz + (grad.moistGradZ * hyd + grad.nutrGradZ * 0.35) * 1.6 + this.rng.range(-0.22, 0.22);
            this._createRootNode(r.id, r.order, r.x, r.y, r.z, dx, dy, dz, clamp(lerp(0.06, 0.82, clamp(ageYears / 7, 0, 1)) * Math.pow(0.84, r.order), 0.045, 0.92), Math.max(0.001, r.radius * 0.86));
            grew = true;
          }
          if (r.order < 2 && r.lateralSpawned < (r.order === 0 ? 3 : 2) && radialDist < maxSpread * 0.9 && this.rng() < spawnProb * 0.55) {
            const az = r.id * GOLDEN_ANGLE + r.lateralSpawned * 2.1 + this.rng.range(-0.3, 0.3);
            this._createRootNode(r.id, r.order + 1, r.x, r.y, r.z, Math.cos(az) * 0.85, -0.32 - this.rng() * 0.32, Math.sin(az) * 0.85, clamp(lerp(0.055, 0.72, clamp(ageYears / 7, 0, 1)), 0.045, 0.80), Math.max(0.001, r.radius * 0.70));
            r.lateralSpawned++; grew = true;
          }
        }
      }
      const rootTipR = 0.0014 + clamp(ageYears / 25, 0, 1) * 0.005;
      for (let i = this.roots.length - 1; i >= 0; i--) {
        const r = this.roots[i];
        if (!r.alive) continue;
        let sum = Math.pow(rootTipR, 2.35);
        for (let c = 0; c < r.children.length; c++) { const ch = this.roots[r.children[c]]; if (ch && ch.alive) sum += Math.pow(ch.baseRadius, 2.35); }
        const tr = clamp(Math.pow(sum, 1 / 2.35), 0.001, 0.14);
        if (tr > r.radius) r.radius = lerp(r.radius, tr, clamp(dt * 0.02, 0, 0.25));
        r.baseRadius = clamp(r.radius * 1.06, 0.001, 0.16);
      }
      if (grew) this.meshVersion++;
    }

    _updateMetricsAndStage(day) {
      const m = this.metrics;
      let maxY = 0, minX = 0, maxX = 0, minZ = 0, maxZ = 0, leaves = 0, flowers = 0, fruits = 0, branches = 0;
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i];
        if (!n.alive) continue;
        branches++;
        if (n.y > maxY) maxY = n.y; if (n.x < minX) minX = n.x; if (n.x > maxX) maxX = n.x; if (n.z < minZ) minZ = n.z; if (n.z > maxZ) maxZ = n.z;
        for (let j = 0; j < n.leaves.length; j++) {
          const lf = n.leaves[j];
          if (lf.attached && lf.maturity > 0.05) leaves++;
          if (lf.hasFlower && lf.flowerProgress > 0.05) flowers++;
          if (lf.hasFruit && lf.fruitProgress > 0.05) fruits++;
        }
        for (let k = 0; k < n.cauliClusters.length; k++) {
          if (n.cauliClusters[k].hasFlower) flowers += 2;
          if (n.cauliClusters[k].hasFruit) fruits += 3;
        }
      }
      let maxRootD = this.species.seed.depthM || 0.032, maxRootR = 0.01, rootCount = 0;
      for (let i = 0; i < this.roots.length; i++) {
        const r = this.roots[i];
        if (!r.alive) continue;
        rootCount++;
        if (-r.y > maxRootD) maxRootD = -r.y;
        const rad = Math.hypot(r.x, r.z);
        if (rad > maxRootR) maxRootR = rad;
      }
      m.heightM = maxY; m.canopyWidthM = Math.max(maxX - minX, maxZ - minZ);
      m.trunkDiameterCm = this.nodes.length > 0 ? this.nodes[0].baseRadius * 200 : 0;
      m.rootDepthM = maxRootD; m.rootSpreadM = maxRootR * 2;
      m.leafCount = leaves; m.flowerCount = flowers; m.fruitCount = fruits; m.branchCount = branches; m.rootCount = rootCount;
      const matureDay = this._getMatureDay();
      const st = day >= matureDay ? 6 : day >= 1560 ? 5 : day >= 430 ? 4 : day >= 42 ? 3 : day >= 11 ? 2 : day >= (this.species.seed.imbibitionDays || 3.5) ? 1 : 0;
      this.stageIndex = st; this.stageName = STAGE_NAMES[st];
    }

    _spawnFallingParticle(type, x, y, z, color, size) {
      if (this.fallingParticles.length >= MAX_FALLING) this.fallingParticles.shift();
      this.fallingParticles.push({ type, x, y, z, vx: this.env.windX * 0.6 + this.rng.range(-0.15, 0.15), vy: type === 'water' ? -1.8 : -0.25, vz: this.env.windZ * 0.6 + this.rng.range(-0.15, 0.15), size: size || 0.08, color: color || '#4fc3f7', age: 0, maxAge: type === 'water' ? 1.4 : 4.5 });
    }

    _stepRealtimeParticles(dtReal) {
      for (let i = this.fallingParticles.length - 1; i >= 0; i--) {
        const p = this.fallingParticles[i];
        p.age += dtReal;
        p.vy -= 4.8 * dtReal;
        p.x += p.vx * dtReal; p.y += p.vy * dtReal; p.z += p.vz * dtReal;
        if (p.y <= 0.02 || p.age >= p.maxAge) this.fallingParticles.splice(i, 1);
      }
    }

    getBounds() {
      let minX = -0.04, maxX = 0.04, minY = -(this.species.seed.depthM || 0.032) - 0.02, maxY = 0.04, minZ = -0.04, maxZ = 0.04;
      for (let i = 0; i < this.nodes.length; i++) {
        const n = this.nodes[i]; if (!n.alive) continue;
        const pad = n.leaves.length > 0 ? (this.species.foliage.leafSizeM || 0.12) * 2.5 : n.radius;
        if (n.x - pad < minX) minX = n.x - pad; if (n.x + pad > maxX) maxX = n.x + pad;
        if (n.y + pad > maxY) maxY = n.y + pad; if (n.z - pad < minZ) minZ = n.z - pad; if (n.z + pad > maxZ) maxZ = n.z + pad;
      }
      for (let i = 0; i < this.roots.length; i++) {
        const r = this.roots[i]; if (!r.alive) continue;
        if (r.x < minX) minX = r.x; if (r.x > maxX) maxX = r.x; if (r.y < minY) minY = r.y; if (r.z < minZ) minZ = r.z; if (r.z > maxZ) maxZ = r.z;
      }
      return { minX, maxX, minY, maxY, minZ, maxZ };
    }

    waterAt(wx, wz) {
      this.env.addWater(wx, wz, 0.36);
      const dropY = Math.max(0.4, this.metrics.heightM * 0.25);
      for (let i = 0; i < 10; i++) {
        this._spawnFallingParticle('water', wx + this.rng.range(-0.35, 0.35), dropY + this.rng() * 0.4, wz + this.rng.range(-0.35, 0.35), '#4fc3f7', 0.06);
      }
    }
  }

  TreeSim.TreeSimulation3D = TreeSimulation3D;
  TreeSim.simulateToDay = function simulateToDay(speciesId, seed, targetDay, envOverrides) {
    const sim = new TreeSimulation3D(speciesId, seed);
    const ov = envOverrides || {};
    if (ov.sunIntensity !== undefined) sim.env.controls.sunIntensity = ov.sunIntensity;
    if (ov.rainLevel !== undefined) sim.env.controls.rainLevel = ov.rainLevel;
    const rawGoal = Number(targetDay);
    const goal = isFinite(rawGoal) ? clamp(rawGoal, 0, 20000) : 0;
    // Step naturally to goal day so seasonal flowering/fruiting at stage 6 lands on peak day
    let iterGuard = 0;
    while (sim.env.day < goal - 1e-5 && iterGuard < 20000) {
      const rem = goal - sim.env.day;
      const step = sim.env.day < 45 ? 0.5 : (sim.env.day < 400 ? 2.0 : 6.0);
      sim.step(Math.min(step, rem), 0);
      iterGuard++;
    }
    if (ov.lockedSeason === 2 || ov.lockedSeason === 3) {
      sim.env.controls.lockedSeason = ov.lockedSeason;
      sim.env.seasonIndex = ov.lockedSeason;
      sim.env.dayOfYear = ov.lockedSeason * 91.25 + 45;
      sim.stepPhenologyOnly(45);
    }
    return sim;
  };
})(typeof window !== 'undefined' ? window : globalThis);

/* ===== renderer3d.js ===== */
(function(global) {
  'use strict';
  const TreeSim = global.TreeSim = global.TreeSim || {};
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function norm3(v) { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross3(a, b) { return [a[1]*b[2] - a[2]*b[1], a[2]*b[0] - a[0]*b[2], a[0]*b[1] - a[1]*b[0]]; }
  function dot3(a, b) { return a[0]*b[0] + a[1]*b[1] + a[2]*b[2]; }
  function hexToRgb01(hex) {
    if (!hex || typeof hex !== 'string') return [0.3, 0.5, 0.25];
    const h = hex.replace('#', '');
    const n = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
    if (!isFinite(n)) return [0.3, 0.5, 0.25];
    return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  function rgb01ToCss(rgb, m = 1, a = 1) {
    return `rgba(${clamp(Math.round(rgb[0]*255*m), 0, 255)},${clamp(Math.round(rgb[1]*255*m), 0, 255)},${clamp(Math.round(rgb[2]*255*m), 0, 255)},${a})`;
  }
  function mixRgb(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
  function createRng(seed) {
    let a = seed >>> 0;
    return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }

  function paintSpeciesAtlas(species) {
    const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 512;
    const c = cv.getContext('2d'), fol = species.foliage || {}, cols = fol.colors || {}, shape = fol.leafShape || 'lobed';
    const barkDark = hexToRgb01((species.bark && species.bark.deepFurrowColor) || '#2a1f18');
    const cSpring = hexToRgb01(cols.springLeaf || '#85c241'), cSum = hexToRgb01(cols.summerLeaf || '#2f6d28'), cDeep = hexToRgb01(cols.summerDeep || '#1b4717');
    const cAut1 = hexToRgb01(cols.autumnEarly || '#d99b26'), cAut2 = hexToRgb01(cols.autumnPeak || '#c2571a');
    const cBloom = hexToRgb01(cols.bloom || '#f7d12e'), cBloomCtr = hexToRgb01(cols.bloomCenter || '#c97a16'), cFruit = hexToRgb01(cols.fruit || '#7a5229');

    function drawSingleLeaf(ctx, leafShape, len, cD, cB, cL) {
      ctx.save(); ctx.lineCap = 'round';
      if (leafShape === 'needle') {
        for (let i = 0; i < 20; i++) {
          const ang = lerp(-Math.PI * 0.78, Math.PI * 0.78, i / 19);
          const nLen = len * (0.45 + 0.36 * Math.cos(ang * 0.55));
          ctx.save(); ctx.rotate(ang); ctx.fillStyle = i % 2 === 0 ? rgb01ToCss(cB, 0.96) : rgb01ToCss(cL, 0.95);
          ctx.beginPath(); ctx.moveTo(-len * 0.032, 0); ctx.lineTo(0, -nLen); ctx.lineTo(len * 0.032, 0); ctx.closePath(); ctx.fill(); ctx.restore();
        }
        ctx.restore(); return;
      }
      if (leafShape === 'bipinnate') {
        ctx.strokeStyle = rgb01ToCss(cB, 0.9); ctx.lineWidth = 2.0; ctx.beginPath(); ctx.moveTo(0, len * 0.16); ctx.lineTo(0, -len * 0.88); ctx.stroke();
        for (let r = 0; r < 6; r++) {
          const py = lerp(0, -len * 0.78, r / 5), span = len * (0.42 - Math.abs(r - 2.3) * 0.065);
          for (let s = -1; s <= 1; s += 2) {
            ctx.strokeStyle = rgb01ToCss(cD, 0.88); ctx.lineWidth = 1.1; ctx.beginPath(); ctx.moveTo(0, py); ctx.lineTo(s * span, py - len * 0.07); ctx.stroke();
            for (let l = 1; l <= 5; l++) {
              const f = l / 5.2, lx = s * span * f, ly = py - len * 0.07 * f;
              ctx.fillStyle = l % 2 === 0 ? rgb01ToCss(cL, 0.96) : rgb01ToCss(cB, 0.96);
              ctx.beginPath(); ctx.ellipse(lx, ly - 3, 2.5, 5.0, s * 0.35, 0, Math.PI * 2); ctx.fill();
              ctx.beginPath(); ctx.ellipse(lx, ly + 3, 2.3, 4.4, -s * 0.35, 0, Math.PI * 2); ctx.fill();
            }
          }
        }
        ctx.restore(); return;
      }
      if (leafShape === 'palmate') {
        ctx.strokeStyle = rgb01ToCss(cD, 0.92); ctx.lineWidth = 2.2; ctx.beginPath(); ctx.moveTo(0, len * 0.20); ctx.lineTo(0, -len * 0.05); ctx.stroke();
        const angs = [-1.18, -0.58, 0, 0.58, 1.18], lens = [0.52, 0.72, 0.86, 0.72, 0.52];
        for (let k = 0; k < 5; k++) {
          ctx.save(); ctx.translate(0, -len * 0.05); ctx.rotate(angs[k]);
          const ll = len * lens[k], lw = ll * 0.34, g = ctx.createLinearGradient(0, 0, 0, -ll);
          g.addColorStop(0, rgb01ToCss(cD)); g.addColorStop(0.5, rgb01ToCss(cB)); g.addColorStop(1, rgb01ToCss(cL, 1.06));
          ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(lw, -ll * 0.25, lw * 0.8, -ll * 0.75, 0, -ll); ctx.bezierCurveTo(-lw * 0.8, -ll * 0.75, -lw, -ll * 0.25, 0, 0); ctx.fill(); ctx.restore();
        }
        ctx.restore(); return;
      }
      ctx.strokeStyle = rgb01ToCss(cD, 0.95); ctx.lineWidth = Math.max(1.8, len * 0.035);
      ctx.beginPath(); ctx.moveTo(0, len * 0.16); ctx.lineTo(0, -len * 0.02); ctx.stroke();
      const g = ctx.createLinearGradient(0, 0, 0, -len);
      g.addColorStop(0, rgb01ToCss(cD)); g.addColorStop(0.52, rgb01ToCss(cB)); g.addColorStop(1, rgb01ToCss(cL, 1.08));
      ctx.fillStyle = g;
      if (leafShape === 'lobed') {
        const w = len * 0.48;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.bezierCurveTo(w*0.5, -len*0.08, w*0.95, -len*0.18, w*0.48, -len*0.30);
        ctx.bezierCurveTo(w*1.08, -len*0.44, w*0.98, -len*0.62, w*0.45, -len*0.66);
        ctx.bezierCurveTo(w*0.72, -len*0.80, w*0.36, -len*0.98, 0, -len);
        ctx.bezierCurveTo(-w*0.36, -len*0.98, -w*0.72, -len*0.80, -w*0.45, -len*0.66);
        ctx.bezierCurveTo(-w*0.98, -len*0.62, -w*1.08, -len*0.44, -w*0.48, -len*0.30);
        ctx.bezierCurveTo(-w*0.95, -len*0.18, -w*0.5, -len*0.08, 0, 0); ctx.fill();
      } else {
        const w = len * (leafShape === 'willow' ? 0.15 : leafShape === 'lanceolate' ? 0.26 : 0.44);
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.bezierCurveTo(w * 1.05, -len * 0.24, w * 0.88, -len * 0.76, 0, -len);
        ctx.bezierCurveTo(-w * 0.88, -len * 0.76, -w * 1.05, -len * 0.24, 0, 0); ctx.fill();
      }
      ctx.restore();
    }

    const palettes = [
      { d: mixRgb(cSpring, cDeep, 0.45), b: cSpring, l: mixRgb(cSpring, [0.95, 0.98, 0.65], 0.35) },
      { d: cDeep, b: cSum, l: mixRgb(cSum, cSpring, 0.58) },
      { d: mixRgb(cAut1, cDeep, 0.35), b: cAut1, l: mixRgb(cAut1, [1, 0.94, 0.55], 0.35) },
      { d: mixRgb(cAut2, [0.22, 0.08, 0.04], 0.45), b: cAut2, l: mixRgb(cAut2, cAut1, 0.45) }
    ];
    for (let t = 0; t < 4; t++) {
      const pal = palettes[t]; c.save(); c.translate(t * 256 + 128, 128);
      if (shape === 'needle') {
        const nRng = createRng(1700 + t * 137);
        const rows = [{ y: 20, rx: 56, n: 6, s: 58, cD: pal.d, cB: pal.d, cL: pal.b }, { y: 2, rx: 70, n: 8, s: 66, cD: pal.d, cB: pal.b, cL: pal.l }, { y: -14, rx: 52, n: 7, s: 60, cD: pal.b, cB: pal.l, cL: mixRgb(pal.l, [0.95, 1, 0.72], 0.32) }];
        for (const rw of rows) {
          for (let k = 0; k < rw.n; k++) {
            const frac = k / Math.max(1, rw.n - 1), x = lerp(-rw.rx, rw.rx, frac) + (nRng() - 0.5) * 16;
            const y = rw.y + (nRng() - 0.5) * 14 + Math.pow((frac - 0.5) * 2, 2) * 10;
            c.save(); c.translate(x, y); c.rotate((x / 72) * 0.42 + (nRng() - 0.5) * 0.28);
            drawSingleLeaf(c, 'needle', rw.s * (0.82 + nRng() * 0.34), rw.cD, rw.cB, rw.cL); c.restore();
          }
        }
      } else {
        const sg = c.createRadialGradient(0, 8, 8, 0, 6, 94);
        sg.addColorStop(0, rgb01ToCss(pal.d, 0.82, 0.65)); sg.addColorStop(1, rgb01ToCss(pal.d, 0.82, 0));
        c.fillStyle = sg; c.beginPath(); c.arc(0, 6, 94, 0, Math.PI * 2); c.fill();
        c.strokeStyle = rgb01ToCss(barkDark, 1, 0.82); c.lineWidth = 3.2; c.beginPath(); c.moveTo(0, 38); c.lineTo(0, -24); c.stroke();
        const rng = createRng(900 + t * 211), count = shape === 'bipinnate' ? 8 : shape === 'willow' ? 14 : 13;
        for (let i = 0; i < count; i++) {
          const ring = i < count * 0.42 ? 0 : i < count * 0.78 ? 1 : 2;
          const ang = (i / count) * Math.PI * 2 + t * 0.55 + (rng() - 0.5) * 0.4;
          const dist = ring === 0 ? 18 + rng() * 24 : ring === 1 ? 10 + rng() * 18 : rng() * 14;
          const lx = Math.cos(ang) * dist, ly = shape === 'willow' ? -45 + i * 7 : Math.sin(ang) * dist * 0.84 + (ring === 0 ? 8 : ring === 2 ? -10 : 0);
          const rot = shape === 'willow' ? Math.PI + (rng() - 0.5) * 0.55 : ang + Math.PI * 0.5 + (rng() - 0.5) * 0.45;
          const lLen = (shape === 'bipinnate' ? 86 : shape === 'lanceolate' || shape === 'willow' ? 84 : 74) * (0.82 + rng() * 0.34);
          c.save(); c.translate(lx, ly); c.rotate(rot);
          drawSingleLeaf(c, shape, lLen, ring === 0 ? pal.d : pal.b, ring === 0 ? pal.d : ring === 1 ? pal.b : pal.l, ring === 2 ? mixRgb(pal.l, [1, 0.99, 0.78], 0.28) : pal.l);
          c.restore();
        }
      }
      c.restore();
    }

    // Tile 5: Blossoms
    c.save(); c.translate(384, 384);
    const bRng = createRng(555);
    if (species.id === 'jabuticaba') {
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2 + bRng() * 0.1, r = 46 + bRng() * 44;
        c.strokeStyle = 'rgba(255,254,246,0.92)'; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke();
        c.fillStyle = '#f5de8a'; c.beginPath(); c.arc(Math.cos(a) * r, Math.sin(a) * r, 3.2, 0, Math.PI * 2); c.fill();
      }
    } else if (species.id === 'ipe') {
      for (let k = 0; k < 10; k++) {
        const ka = (k / 10) * Math.PI * 2 + bRng() * 0.3, kr = k < 3 ? 12 + bRng() * 14 : 36 + bRng() * 24;
        c.save(); c.translate(Math.cos(ka) * kr, Math.sin(ka) * kr);
        for (let p = 0; p < 5; p++) {
          c.save(); c.rotate((p / 5) * Math.PI * 2);
          const pg = c.createRadialGradient(0, -16, 2, 0, -16, 22);
          pg.addColorStop(0, '#fff59d'); pg.addColorStop(0.6, '#f9c715'); pg.addColorStop(1, '#d98c08');
          c.fillStyle = pg; c.beginPath(); c.ellipse(0, -16, 13, 18, 0, 0, Math.PI * 2); c.fill(); c.restore();
        }
        c.fillStyle = '#c46c0c'; c.beginPath(); c.arc(0, 0, 5.5, 0, Math.PI * 2); c.fill(); c.restore();
      }
    } else if (species.id === 'flamboyant') {
      for (let k = 0; k < 6; k++) {
        const ka = (k / 6) * Math.PI * 2 + 0.3, kr = k === 0 ? 4 : 38;
        c.save(); c.translate(Math.cos(ka) * kr, Math.sin(ka) * kr);
        for (let p = 0; p < 5; p++) {
          c.save(); c.rotate((p / 5) * Math.PI * 2 - Math.PI * 0.5);
          const pg = c.createRadialGradient(0, -22, 2, 0, -22, 28);
          if (p === 0) { pg.addColorStop(0, '#fff9d6'); pg.addColorStop(0.55, '#ffd038'); pg.addColorStop(1, '#f0341a'); }
          else { pg.addColorStop(0, '#ff7722'); pg.addColorStop(0.55, '#ec2812'); pg.addColorStop(1, '#9c1208'); }
          c.fillStyle = pg; c.beginPath(); c.ellipse(0, -24, 14, 22, 0, 0, Math.PI * 2); c.fill(); c.restore();
        }
        c.fillStyle = '#ffe866'; c.beginPath(); c.arc(0, 0, 5, 0, Math.PI * 2); c.fill(); c.restore();
      }
    } else {
      const bCount = species.id === 'cherry' ? 9 : 6;
      for (let k = 0; k < bCount; k++) {
        const ka = (k / bCount) * Math.PI * 2 + 0.2, kr = k < 2 ? 12 : 38 + bRng() * 14;
        c.save(); c.translate(Math.cos(ka) * kr, Math.sin(ka) * kr);
        for (let p = 0; p < 5; p++) {
          c.save(); c.rotate((p / 5) * Math.PI * 2);
          const pg = c.createRadialGradient(0, -16, 2, 0, -16, 22);
          pg.addColorStop(0, '#ffffff'); pg.addColorStop(0.65, rgb01ToCss(cBloom)); pg.addColorStop(1, rgb01ToCss(mixRgb(cBloom, cBloomCtr, 0.25)));
          c.fillStyle = pg; c.beginPath(); c.ellipse(0, -16, 12, 17, 0, 0, Math.PI * 2); c.fill(); c.restore();
        }
        c.fillStyle = rgb01ToCss(cBloomCtr); c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.fill(); c.restore();
      }
    }
    c.restore();

    // Tile 7: Hanging pod / cone / acorn
    c.save(); c.translate(896, 384);
    const fType = fol.fruitType || 'acorn';
    if (fType === 'flamboyant_pod' || fType === 'pod') { c.fillStyle = rgb01ToCss(cFruit); c.beginPath(); c.ellipse(0, 12, 16, 84, 0.08, 0, Math.PI * 2); c.fill(); }
    else if (fType === 'cone') { c.fillStyle = '#5c3c22'; c.beginPath(); c.ellipse(0, 0, 42, 56, 0, 0, Math.PI * 2); c.fill(); }
    else {
      const fg = c.createRadialGradient(-16, -16, 6, 0, 0, 56);
      fg.addColorStop(0, '#fff2cc'); fg.addColorStop(0.35, rgb01ToCss(cFruit, 1.15)); fg.addColorStop(1, rgb01ToCss(cFruit, 0.55));
      c.fillStyle = fg; c.beginPath(); c.arc(0, 0, 54, 0, Math.PI * 2); c.fill();
    }
    c.restore();
    return cv;
  }

  function paintSoilSideCanvas(avgMoisture) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d'), wetDark = lerp(1.08, 0.78, clamp(avgMoisture || 0.6, 0, 1));
    const g = c.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0.00, `rgb(${Math.round(52*wetDark)},${Math.round(37*wetDark)},${Math.round(24*wetDark)})`);
    g.addColorStop(0.10, `rgb(${Math.round(86*wetDark)},${Math.round(58*wetDark)},${Math.round(34*wetDark)})`);
    g.addColorStop(0.48, `rgb(${Math.round(112*wetDark)},${Math.round(74*wetDark)},${Math.round(44*wetDark)})`);
    g.addColorStop(0.78, `rgb(${Math.round(76*wetDark)},${Math.round(64*wetDark)},${Math.round(55*wetDark)})`);
    g.addColorStop(1.00, `rgb(${Math.round(48*wetDark)},${Math.round(52*wetDark)},${Math.round(58*wetDark)})`);
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    const rng = createRng(2026);
    for (let i = 0; i < 110; i++) {
      const px = rng() * 256, py = rng() * 256;
      c.fillStyle = py > 185 ? 'rgba(155,160,168,0.25)' : 'rgba(218,178,132,0.14)';
      c.beginPath(); c.ellipse(px, py, 2 + rng() * 5, 1.5 + rng() * 3, rng() * Math.PI, 0, Math.PI * 2); c.fill();
    }
    return cv;
  }

  function paintMeadowCanvas(seasonIndex, hasCanopy) {
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 256;
    const c = cv.getContext('2d');
    const palettes = [['#558c38', '#41702a', '#2e521e'], ['#467a2e', '#356122', '#254718'], ['#697230', '#545b25', '#3e421b'], ['#4e5b46', '#3d4837', '#2c3428']];
    const pal = palettes[clamp(seasonIndex || 0, 0, 3)];
    const g = c.createLinearGradient(0, 0, 256, 256);
    g.addColorStop(0, pal[0]); g.addColorStop(0.5, pal[1]); g.addColorStop(1, pal[2]);
    c.fillStyle = g; c.fillRect(0, 0, 256, 256);
    const rng = createRng(3141);
    for (let i = 0; i < 380; i++) {
      const x = rng() * 256, y = rng() * 256;
      c.strokeStyle = rng() > 0.5 ? 'rgba(145,195,85,0.22)' : 'rgba(24,48,16,0.24)';
      c.lineWidth = 1.3; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (rng() - 0.5) * 6, y - 4 - rng() * 6); c.stroke();
    }
    if (seasonIndex === 2) {
      for (let i = 0; i < 70; i++) {
        c.fillStyle = rng() > 0.45 ? 'rgba(214,134,34,0.62)' : 'rgba(176,74,24,0.58)';
        c.beginPath(); c.ellipse(40 + rng() * 176, 40 + rng() * 176, 3.5, 2, rng() * Math.PI, 0, Math.PI * 2); c.fill();
      }
    }
    if (hasCanopy) {
      const sh = c.createRadialGradient(118, 122, 8, 118, 122, 98);
      sh.addColorStop(0, 'rgba(8,15,8,0.50)'); sh.addColorStop(1, 'rgba(8,15,8,0)');
      c.fillStyle = sh; c.beginPath(); c.arc(118, 122, 98, 0, Math.PI * 2); c.fill();
    }
    return cv;
  }

  class TreeRenderer3D {
    constructor(glCanvas, overlayCanvas, opts) {
      this.opts = opts || {};
      this.transparentBg = !!this.opts.transparentBg;
      this.showScaleBar = this.opts.showScaleBar !== undefined ? !!this.opts.showScaleBar : !this.transparentBg;
      this.canvas = glCanvas;
      this.overlayCanvas = overlayCanvas || null;
      this.octx = this.overlayCanvas ? this.overlayCanvas.getContext('2d') : null;
      const glOpts = { antialias: true, alpha: this.transparentBg, preserveDrawingBuffer: !!this.opts.preserveDrawingBuffer };
      this.gl = glCanvas ? (glCanvas.getContext('webgl2', glOpts) || glCanvas.getContext('webgl', glOpts)) : null;

      this.width = 400; this.height = 400;
      this.camera = { yaw: 0.68, pitch: 0.36, zoom: 1.0, targetX: 0, targetY: 0.02, targetZ: 0, halfH: 0.14, autoFrame: true, autoSpin: false };
      this._lastMeshVersion = -1; this._lastSpeciesId = null; this._lastSeasonTex = -1;
      this._dioramaS = 0.09; this._dioramaD = -0.09;
      this._mvp = new Float32Array(16);
      this._matP = new Float32Array(16);
      this._matV = new Float32Array(16);
      this._camPos = [0, 2, 10]; this._camRight = [1, 0, 0]; this._camUp = [0, 1, 0]; this._camFwd = [0, 0, 1];
      this._enabledAttribMask = 0;
      this._boundsSim = null; this._boundsVersion = -1; this._cachedBounds = null;
      this._barkRgbCache = {};
      this._ptsBuf = new Float32Array(256 * 8);
      this._backWalls = []; this._frontWalls = [];
      this._time = 0; this.atlasCache = {};

      if (this.gl) {
        this._initPrograms();
        this.texSoil = this._createTex(paintSoilSideCanvas(0.6));
        this.texMeadow = this._createTex(paintMeadowCanvas(0, false));
        this.bufSky = this.gl.createBuffer();
        this.gl.bindBuffer(this.gl.ARRAY_BUFFER, this.bufSky);
        this.gl.bufferData(this.gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, 1,1, -1,-1, 1,1, -1,1]), this.gl.STATIC_DRAW);
        this.bufPts = this.gl.createBuffer();
        this._buildDioramaBuffers(0.12, -0.10);
      }
      this.resize();
    }

    _compile(type, src) {
      const gl = this.gl, sh = gl.createShader(type);
      gl.shaderSource(sh, src); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && typeof console !== 'undefined' && console.warn) {
        console.warn('TreeRenderer3D shader compile error:', gl.getShaderInfoLog(sh));
      }
      return sh;
    }
    _link(vs, fs) {
      const gl = this.gl, p = gl.createProgram();
      const vsObj = this._compile(gl.VERTEX_SHADER, vs);
      const fsObj = this._compile(gl.FRAGMENT_SHADER, fs);
      gl.attachShader(p, vsObj);
      gl.attachShader(p, fsObj);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && typeof console !== 'undefined' && console.warn) {
        console.warn('TreeRenderer3D program link error:', gl.getProgramInfoLog(p));
      }
      gl.deleteShader(vsObj);
      gl.deleteShader(fsObj);
      return p;
    }
    _setEnabledAttribs(mask) {
      const gl = this.gl;
      let diff = this._enabledAttribMask ^ mask;
      if (!diff) return;
      for (let i = 0; diff && i < 31; i++) {
        const bit = 1 << i;
        if (diff & bit) {
          if (mask & bit) gl.enableVertexAttribArray(i);
          else gl.disableVertexAttribArray(i);
          diff &= ~bit;
        }
      }
      this._enabledAttribMask = mask;
    }
    _createTex(srcCanvas) {
      const gl = this.gl, tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.generateMipmap(gl.TEXTURE_2D);
      return tex;
    }
    _updateTex(tex, srcCanvas) {
      const gl = this.gl;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, srcCanvas);
      gl.generateMipmap(gl.TEXTURE_2D);
    }

    _initPrograms() {
      this.progSky = this._link(
        `attribute vec2 aPos; varying vec2 vUV; void main(){ vUV = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.999, 1.0); }`,
        `precision mediump float; varying vec2 vUV; uniform vec3 uTopCol; uniform vec3 uMidCol; uniform vec3 uBotCol;
         void main(){ vec3 col = vUV.y > 0.45 ? mix(uMidCol, uTopCol, (vUV.y - 0.45) / 0.55) : mix(uBotCol, uMidCol, vUV.y / 0.45); gl_FragColor = vec4(col, 1.0); }`
      );
      this.progMesh = this._link(
        `attribute vec3 aPos; attribute vec3 aNorm; attribute vec4 aCol; attribute float aMat; uniform mat4 uMVP;
         varying vec3 vPos; varying vec3 vNorm; varying vec4 vCol; varying float vMat;
         void main(){ gl_Position = uMVP * vec4(aPos, 1.0); vPos = aPos; vNorm = aNorm; vCol = aCol; vMat = aMat; }`,
        `precision mediump float; varying vec3 vPos; varying vec3 vNorm; varying vec4 vCol; varying float vMat;
         uniform vec3 uSunDir; uniform vec3 uCamPos; uniform vec3 uBarkAlt; uniform vec3 uBarkDark; uniform float uBarkScale; uniform float uDormancy;
         float hash3(vec3 p){ return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
         float noise3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
           return mix(mix(mix(hash3(i), hash3(i+vec3(1,0,0)), f.x), mix(hash3(i+vec3(0,1,0)), hash3(i+vec3(1,1,0)), f.x), f.y),
                      mix(mix(hash3(i+vec3(0,0,1)), hash3(i+vec3(1,0,1)), f.x), mix(hash3(i+vec3(0,1,1)), hash3(i+vec3(1,1,1)), f.x), f.y), f.z); }
         void main(){
           vec3 N = normalize(vNorm); if (vMat > 6.5 && !gl_FrontFacing) N = -N;
           vec3 L = normalize(uSunDir), V = normalize(uCamPos - vPos);
           vec3 albedo = vCol.rgb; float specPow = 18.0, specAmt = 0.08, outAlpha = vCol.a;
           vec3 sp = vPos * uBarkScale;
           if (vMat > 0.5 && vMat < 1.5){ float m = noise3(vec3(sp.x*4.5, sp.y*2.4, sp.z*4.5)); if (m > 0.56) albedo = mix(albedo, uBarkAlt, 0.72); else if (m < 0.36) albedo = mix(albedo, uBarkDark, 0.42); specAmt = 0.14; }
           else if (vMat > 1.5 && vMat < 2.5){ float ridge = sin(atan(vPos.z, vPos.x)*14.0 + noise3(sp*4.0)*3.8); albedo = mix(uBarkDark, albedo, smoothstep(-0.65, 0.55, ridge)); specAmt = 0.05; }
           else if (vMat > 2.5 && vMat < 3.5){ float streak = smoothstep(0.76, 0.94, sin(sp.y*24.0 + noise3(sp*3.0)*2.5)) * step(0.42, noise3(sp*6.0)); albedo = mix(albedo, uBarkAlt*1.25, streak*0.65); specAmt = 0.22; }
           else if (vMat > 3.5 && vMat < 4.5){ float plate = noise3(vec3(sp.x*3.2, sp.y*5.8, sp.z*3.2)); albedo = mix(mix(uBarkDark, albedo, 0.58), mix(albedo, uBarkAlt, 0.25), smoothstep(-0.85, 0.55, sin(sp.y*7.5+plate*2.8))*0.55 + plate*0.45); specAmt = 0.06; }
           else if (vMat > 4.5 && vMat < 5.5){ specPow = 44.0; specAmt = 0.68; }
           else if (vMat > 6.5){ specPow = 24.0; specAmt = 0.22; outAlpha = 1.0; }
           float diff = clamp((dot(N, L) + 0.26) / 1.26, 0.0, 1.0);
           vec3 amb = mix(vec3(0.24, 0.21, 0.18), vec3(0.48, 0.55, 0.62), 0.5 + 0.5 * N.y);
           float spec = pow(max(dot(N, normalize(L + V)), 0.0), specPow) * specAmt;
           vec3 col = albedo * (amb * 0.62 + vec3(1.06, 1.01, 0.91) * diff * 0.85) + vec3(spec);
           if (vMat > 4.5 && uDormancy > 0.01) {
             float g = dot(col, vec3(0.299, 0.587, 0.114));
             vec3 cool = mix(vec3(g), vec3(g * 0.86, g * 0.84, g * 0.78), 0.6);
             col = mix(col, cool, uDormancy * 0.72);
           }
           gl_FragColor = vec4(col, outAlpha);
         }`
      );
      this.progBill = this._link(
        `attribute vec3 aCenter; attribute vec2 aCorner; attribute vec2 aUV; attribute float aSize; attribute float aRot; attribute float aPhase; attribute float aLit;
         uniform mat4 uMVP; uniform vec3 uCamRight; uniform vec3 uCamUp; uniform float uTime; uniform float uWind;
         varying vec2 vUV; varying float vLit;
         void main(){
           float sway = sin(uTime * 2.2 + aPhase + aCenter.x * 0.8) * (0.04 + abs(uWind) * 0.09);
           float r = aRot + sway, cr = cos(r), sr = sin(r);
           vec2 rc = vec2(aCorner.x * cr - aCorner.y * sr, aCorner.x * sr + aCorner.y * cr) * aSize;
           vec3 wp = aCenter + uCamRight * rc.x + uCamUp * rc.y; wp.x += sway * aSize * 0.18;
           gl_Position = uMVP * vec4(wp, 1.0); vUV = aUV; vLit = aLit;
         }`,
        `precision mediump float; varying vec2 vUV; varying float vLit; uniform sampler2D uTex; uniform float uDormancy;
         void main(){
           vec4 t = texture2D(uTex, vUV); if (t.a < 0.34) discard;
           vec3 col = t.rgb * mix(vec3(0.54, 0.62, 0.68), vec3(1.15, 1.11, 0.96), vLit);
           if (uDormancy > 0.01) {
             float g = dot(col, vec3(0.299, 0.587, 0.114));
             vec3 dCol = mix(vec3(g * 1.04, g * 0.92, g * 0.68), vec3(g * 0.78, g * 0.80, g * 0.84), smoothstep(0.35, 0.85, uDormancy));
             col = mix(col, dCol, uDormancy * 0.78);
           }
           gl_FragColor = vec4(col, 1.0);
         }`
      );
      this.progSoil = this._link(
        `attribute vec3 aPos; attribute vec3 aNorm; attribute vec2 aUV; uniform mat4 uMVP; varying vec2 vUV; varying vec3 vNorm;
         void main(){ gl_Position = uMVP * vec4(aPos, 1.0); vUV = aUV; vNorm = aNorm; }`,
        `precision mediump float; varying vec2 vUV; varying vec3 vNorm; uniform sampler2D uTex; uniform vec3 uSunDir; uniform float uAlpha;
         void main(){ vec4 t = texture2D(uTex, vUV); float diff = clamp((dot(normalize(vNorm), normalize(uSunDir)) + 0.48) / 1.48, 0.48, 1.08); gl_FragColor = vec4(t.rgb * diff, uAlpha); }`
      );
      this.progPts = this._link(
        `attribute vec3 aPos; attribute vec4 aCol; attribute float aPtSize; uniform mat4 uMVP; varying vec4 vCol;
         void main(){ gl_Position = uMVP * vec4(aPos, 1.0); gl_PointSize = aPtSize; vCol = aCol; }`,
        `precision mediump float; varying vec4 vCol;
         void main(){ float r = length(gl_PointCoord - vec2(0.5)); if (r > 0.5) discard; gl_FragColor = vec4(vCol.rgb, smoothstep(0.5, 0.12, r) * vCol.a); }`
      );

      const gl = this.gl;
      const maskOf = (locs) => {
        let m = 0;
        for (let i = 0; i < locs.length; i++) if (locs[i] >= 0 && locs[i] < 31) m |= (1 << locs[i]);
        return m;
      };
      const aSkyPos = gl.getAttribLocation(this.progSky, 'aPos');
      const aMeshPos = gl.getAttribLocation(this.progMesh, 'aPos');
      const aMeshNorm = gl.getAttribLocation(this.progMesh, 'aNorm');
      const aMeshCol = gl.getAttribLocation(this.progMesh, 'aCol');
      const aMeshMat = gl.getAttribLocation(this.progMesh, 'aMat');
      const aBillCen = gl.getAttribLocation(this.progBill, 'aCenter');
      const aBillCor = gl.getAttribLocation(this.progBill, 'aCorner');
      const aBillUV = gl.getAttribLocation(this.progBill, 'aUV');
      const aBillSiz = gl.getAttribLocation(this.progBill, 'aSize');
      const aBillRot = gl.getAttribLocation(this.progBill, 'aRot');
      const aBillPha = gl.getAttribLocation(this.progBill, 'aPhase');
      const aBillLit = gl.getAttribLocation(this.progBill, 'aLit');
      const aSoilPos = gl.getAttribLocation(this.progSoil, 'aPos');
      const aSoilNorm = gl.getAttribLocation(this.progSoil, 'aNorm');
      const aSoilUV = gl.getAttribLocation(this.progSoil, 'aUV');
      const aPtsPos = gl.getAttribLocation(this.progPts, 'aPos');
      const aPtsCol = gl.getAttribLocation(this.progPts, 'aCol');
      const aPtsSiz = gl.getAttribLocation(this.progPts, 'aPtSize');

      this._loc = {
        sky: {
          uTopCol: gl.getUniformLocation(this.progSky, 'uTopCol'),
          uMidCol: gl.getUniformLocation(this.progSky, 'uMidCol'),
          uBotCol: gl.getUniformLocation(this.progSky, 'uBotCol'),
          aPos: aSkyPos,
          mask: maskOf([aSkyPos])
        },
        mesh: {
          uMVP: gl.getUniformLocation(this.progMesh, 'uMVP'),
          uSunDir: gl.getUniformLocation(this.progMesh, 'uSunDir'),
          uCamPos: gl.getUniformLocation(this.progMesh, 'uCamPos'),
          uBarkAlt: gl.getUniformLocation(this.progMesh, 'uBarkAlt'),
          uBarkDark: gl.getUniformLocation(this.progMesh, 'uBarkDark'),
          uBarkScale: gl.getUniformLocation(this.progMesh, 'uBarkScale'),
          uDormancy: gl.getUniformLocation(this.progMesh, 'uDormancy'),
          aPos: aMeshPos, aNorm: aMeshNorm, aCol: aMeshCol, aMat: aMeshMat,
          mask: maskOf([aMeshPos, aMeshNorm, aMeshCol, aMeshMat])
        },
        bill: {
          uMVP: gl.getUniformLocation(this.progBill, 'uMVP'),
          uCamRight: gl.getUniformLocation(this.progBill, 'uCamRight'),
          uCamUp: gl.getUniformLocation(this.progBill, 'uCamUp'),
          uTime: gl.getUniformLocation(this.progBill, 'uTime'),
          uWind: gl.getUniformLocation(this.progBill, 'uWind'),
          uDormancy: gl.getUniformLocation(this.progBill, 'uDormancy'),
          uTex: gl.getUniformLocation(this.progBill, 'uTex'),
          aCenter: aBillCen, aCorner: aBillCor, aUV: aBillUV, aSize: aBillSiz, aRot: aBillRot, aPhase: aBillPha, aLit: aBillLit,
          mask: maskOf([aBillCen, aBillCor, aBillUV, aBillSiz, aBillRot, aBillPha, aBillLit])
        },
        soil: {
          uMVP: gl.getUniformLocation(this.progSoil, 'uMVP'),
          uSunDir: gl.getUniformLocation(this.progSoil, 'uSunDir'),
          uAlpha: gl.getUniformLocation(this.progSoil, 'uAlpha'),
          uTex: gl.getUniformLocation(this.progSoil, 'uTex'),
          aPos: aSoilPos, aNorm: aSoilNorm, aUV: aSoilUV,
          mask: maskOf([aSoilPos, aSoilNorm, aSoilUV])
        },
        pts: {
          uMVP: gl.getUniformLocation(this.progPts, 'uMVP'),
          aPos: aPtsPos, aCol: aPtsCol, aPtSize: aPtsSiz,
          mask: maskOf([aPtsPos, aPtsCol, aPtsSiz])
        }
      };
    }

    _buildDioramaBuffers(S, D) {
      const gl = this.gl; this._dioramaS = S; this._dioramaD = D;
      const topVerts = new Float32Array([-S,0,-S, 0,1,0, 0,0, -S,0,S, 0,1,0, 0,1, S,0,S, 0,1,0, 1,1, -S,0,-S, 0,1,0, 0,0, S,0,S, 0,1,0, 1,1, S,0,-S, 0,1,0, 1,0]);
      if (!this.bufMeadow) this.bufMeadow = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bufMeadow); gl.bufferData(gl.ARRAY_BUFFER, topVerts, gl.STATIC_DRAW);
      const makeWall = (a, b, c, d, n) => new Float32Array([a[0],a[1],a[2], n[0],n[1],n[2], 0,0, b[0],b[1],b[2], n[0],n[1],n[2], 0,1, c[0],c[1],c[2], n[0],n[1],n[2], 1,1, a[0],a[1],a[2], n[0],n[1],n[2], 0,0, c[0],c[1],c[2], n[0],n[1],n[2], 1,1, d[0],d[1],d[2], n[0],n[1],n[2], 1,0]);
      const wallDefs = [
        { n: [0,0,1], data: makeWall([-S,0,S],[-S,D,S],[S,D,S],[S,0,S],[0,0,1]) },
        { n: [1,0,0], data: makeWall([S,0,S],[S,D,S],[S,D,-S],[S,0,-S],[1,0,0]) },
        { n: [0,0,-1], data: makeWall([S,0,-S],[S,D,-S],[-S,D,-S],[-S,0,-S],[0,0,-1]) },
        { n: [-1,0,0], data: makeWall([-S,0,-S],[-S,D,-S],[-S,D,S],[-S,0,S],[-1,0,0]) }
      ];
      if (!this.soilWalls) this.soilWalls = wallDefs.map(w => ({ n: w.n, buf: gl.createBuffer() }));
      for (let i = 0; i < 4; i++) { gl.bindBuffer(gl.ARRAY_BUFFER, this.soilWalls[i].buf); gl.bufferData(gl.ARRAY_BUFFER, wallDefs[i].data, gl.STATIC_DRAW); }
    }

    _getDpr() {
      if (this.opts.fixedDpr != null) {
        const fd = Number(this.opts.fixedDpr);
        return clamp(isFinite(fd) && fd > 0 ? fd : 1, 0.5, 4);
      }
      const wd = typeof window !== 'undefined' ? Number(window.devicePixelRatio) : 1;
      return clamp(isFinite(wd) && wd > 0 ? wd : 1, 1, 2);
    }

    resize() {
      if (!this.canvas) return;
      const dpr = this._getDpr();
      const cw = this.canvas.clientWidth;
      const ch = this.canvas.clientHeight;
      const w = cw > 0 ? cw : (this.width > 0 ? this.width : (this.canvas.width || 360));
      const h = ch > 0 ? ch : (this.height > 0 ? this.height : (this.canvas.height || 360));
      this.width = w; this.height = h;
      const tw = Math.max(1, Math.round(w * dpr));
      const th = Math.max(1, Math.round(h * dpr));
      if (this.canvas.width !== tw) this.canvas.width = tw;
      if (this.canvas.height !== th) this.canvas.height = th;
      if (this.overlayCanvas) {
        if (this.overlayCanvas.width !== tw) this.overlayCanvas.width = tw;
        if (this.overlayCanvas.height !== th) this.overlayCanvas.height = th;
      }
    }

    _getBounds(sim) {
      if (this._boundsSim !== sim || this._boundsVersion !== sim.meshVersion || !this._cachedBounds) {
        this._boundsSim = sim;
        this._boundsVersion = sim.meshVersion;
        this._cachedBounds = sim.getBounds();
      }
      return this._cachedBounds;
    }

    resetIsometricAngle() { this.camera.yaw = 0.68; this.camera.pitch = 0.36; this.camera.autoFrame = true; }
    orbitBy(dYaw, dPitch) { this.camera.yaw += dYaw; this.camera.pitch = clamp(this.camera.pitch + dPitch, 0.08, 1.08); }

    snapFrame(sim) {
      this._boundsVersion = -1;
      const b = this._getBounds(sim);
      const spanY = Math.max(0.11, b.maxY - b.minY);
      const spanXZ = Math.max(0.11, Math.max(b.maxX - b.minX, b.maxZ - b.minZ));
      this.camera.halfH = Math.max(spanY * 0.64, spanXZ * 0.52, 0.095);
      this.camera.targetY = (b.maxY + b.minY) * 0.47;
      this.camera.targetX = 0; this.camera.targetZ = 0;
    }

    _updateMatrices() {
      const cam = this.camera;
      const halfH = Math.max(0.05, isFinite(cam.halfH) ? cam.halfH : 0.14);
      const dist = Math.max(12, halfH * 6);
      const cosP = Math.cos(cam.pitch), sinP = Math.sin(cam.pitch);
      const cx = cam.targetX + Math.sin(cam.yaw) * cosP * dist;
      const cy = cam.targetY + sinP * dist;
      const cz = cam.targetZ + Math.cos(cam.yaw) * cosP * dist;
      this._camPos[0] = cx; this._camPos[1] = cy; this._camPos[2] = cz;

      let zx = cx - cam.targetX, zy = cy - cam.targetY, zz = cz - cam.targetZ;
      const zl = Math.hypot(zx, zy, zz) || 1;
      zx /= zl; zy /= zl; zz /= zl;

      let xx = zz, xy = 0, xz = -zx;
      const xl = Math.hypot(xx, xy, xz) || 1;
      xx /= xl; xy /= xl; xz /= xl;

      const yx = zy * xz - zz * xy;
      const yy = zz * xx - zx * xz;
      const yz = zx * xy - zy * xx;

      this._camRight[0] = xx; this._camRight[1] = xy; this._camRight[2] = xz;
      this._camUp[0] = yx; this._camUp[1] = yy; this._camUp[2] = yz;
      this._camFwd[0] = -zx; this._camFwd[1] = -zy; this._camFwd[2] = -zz;

      const aspect = Math.max(1, this.width) / Math.max(1, this.height);
      const halfW = Math.max(0.05, halfH * aspect), near = -dist * 2.5, far = dist * 4.5;
      const P = this._matP, V = this._matV;
      P.fill(0);
      P[0] = 1 / halfW; P[5] = 1 / halfH; P[10] = -2 / (far - near); P[14] = -(far + near) / (far - near); P[15] = 1;
      V[0] = xx; V[1] = yx; V[2] = zx; V[3] = 0;
      V[4] = xy; V[5] = yy; V[6] = zy; V[7] = 0;
      V[8] = xz; V[9] = yz; V[10] = zz; V[11] = 0;
      V[12] = -(xx * cx + xy * cy + xz * cz);
      V[13] = -(yx * cx + yy * cy + yz * cz);
      V[14] = -(zx * cx + zy * cy + zz * cz);
      V[15] = 1;
      for (let col = 0; col < 4; col++) {
        const c4 = col * 4, v0 = V[c4], v1 = V[c4 + 1], v2 = V[c4 + 2], v3 = V[c4 + 3];
        for (let row = 0; row < 4; row++) {
          this._mvp[c4 + row] = P[row] * v0 + P[4 + row] * v1 + P[8 + row] * v2 + P[12 + row] * v3;
        }
      }
    }

    _getBarkMode(sp) {
      if (sp.bark && sp.bark.mottled) return 1.0;
      if (sp.bark && sp.bark.lenticels) return 3.0;
      if (sp.id === 'pine') return 4.0;
      if (sp.id === 'flamboyant') return 1.0;
      if (sp.bark && (sp.bark.furrowIntensity || 0) >= 0.65) return 2.0;
      return 0.0;
    }

    _rebuildBuffers(sim) {
      const gl = this.gl; if (!gl || (gl.isContextLost && gl.isContextLost())) return;
      const sp = sim.species, bark = sp.bark || {};
      const herbCol = hexToRgb01(bark.herbaceousColor || '#699b3c'), youngCol = hexToRgb01(bark.youngColor || '#7a634b'), matCol = hexToRgb01(bark.matureColor || '#4c3b2e');
      const barkMode = this._getBarkMode(sp), rColYoung = hexToRgb01((sp.roots && sp.roots.colorYoung) || '#e6d8bc'), rColMat = hexToRgb01((sp.roots && sp.roots.colorMature) || '#7c5b3b');
      if (!this.atlasCache[sp.id]) this.atlasCache[sp.id] = this._createTex(paintSpeciesAtlas(sp));
      this.texAtlas = this.atlasCache[sp.id];

      const meshData = [], rootData = [], billData = [];
      const pushTri = (arr, p0, n0, p1, n1, p2, n2, col, mat) => {
        arr.push(p0[0],p0[1],p0[2], n0[0],n0[1],n0[2], col[0],col[1],col[2],col[3], mat,
                 p1[0],p1[1],p1[2], n1[0],n1[1],n1[2], col[0],col[1],col[2],col[3], mat,
                 p2[0],p2[1],p2[2], n2[0],n2[1],n2[2], col[0],col[1],col[2],col[3], mat);
      };
      const addTube = (arr, x0, y0, z0, x1, y1, z1, r0, r1, sides, col, mat) => {
        if (Math.hypot(x1 - x0, y1 - y0, z1 - z0) < 1e-7) return;
        const d = norm3([x1 - x0, y1 - y0, z1 - z0]), u = norm3(cross3(d, Math.abs(d[1]) < 0.9 ? [0,1,0] : [1,0,0])), v = norm3(cross3(d, u));
        const ring0 = [], ring1 = [], norms = [];
        for (let i = 0; i < sides; i++) {
          const a = (i / sides) * Math.PI * 2, nx = Math.cos(a)*u[0]+Math.sin(a)*v[0], ny = Math.cos(a)*u[1]+Math.sin(a)*v[1], nz = Math.cos(a)*u[2]+Math.sin(a)*v[2];
          norms.push([nx, ny, nz]); ring0.push([x0+nx*r0, y0+ny*r0, z0+nz*r0]); ring1.push([x1+nx*r1, y1+ny*r1, z1+nz*r1]);
        }
        for (let i = 0; i < sides; i++) { const j = (i + 1) % sides; pushTri(arr, ring0[i], norms[i], ring0[j], norms[j], ring1[j], norms[j], col, mat); pushTri(arr, ring0[i], norms[i], ring1[j], norms[j], ring1[i], norms[i], col, mat); }
      };
      const addEllipsoid = (arr, cx, cy, cz, rx, ry, rz, col, mat, lon, lat) => {
        for (let la = 0; la < lat; la++) {
          const t0 = (la/lat)*Math.PI, t1 = ((la+1)/lat)*Math.PI;
          for (let lo = 0; lo < lon; lo++) {
            const p0 = (lo/lon)*Math.PI*2, p1 = ((lo+1)/lon)*Math.PI*2;
            const pt = (t, p) => { const nx = Math.sin(t)*Math.cos(p), ny = Math.cos(t), nz = Math.sin(t)*Math.sin(p); return { p: [cx+nx*rx, cy+ny*ry, cz+nz*rz], n: [nx, ny, nz] }; };
            const a = pt(t0,p0), b = pt(t1,p0), c = pt(t1,p1), d = pt(t0,p1);
            if (la > 0) pushTri(arr, a.p, a.n, b.p, b.n, c.p, c.n, col, mat);
            if (la < lat - 1) pushTri(arr, a.p, a.n, c.p, c.n, d.p, d.n, col, mat);
          }
        }
      };

      if (sim.seedObj && sim.seedObj.visible) {
        const sd = sp.seed, sw = 1 + sim.seedObj.swelling * 0.28, rx = (sd.widthM || 0.015) * 0.6 * sw, ry = (sd.heightM || 0.022) * 0.55 * sw;
        const sCol = hexToRgb01(sd.color || '#7c532e'), capCol = hexToRgb01(sd.capColor || '#56381d');
        addEllipsoid(rootData, sim.seedObj.x, sim.seedObj.y, sim.seedObj.z, rx, ry, rx, [sCol[0],sCol[1],sCol[2],1], 6.0, 10, 7);
        if (sd.shape === 'acorn') addEllipsoid(rootData, sim.seedObj.x, sim.seedObj.y + ry * 0.52, sim.seedObj.z, rx * 1.08, ry * 0.48, rx * 1.08, [capCol[0],capCol[1],capCol[2],1], 6.0, 10, 5);
      }
      for (let i = 0; i < sim.roots.length; i++) {
        const r = sim.roots[i]; if (!r.alive) continue;
        const tCol = mixRgb(rColYoung, rColMat, clamp(r.ageDays / 600, 0, 1));
        addTube(rootData, r.baseX, r.baseY, r.baseZ, r.x, r.y, r.z, Math.max(0.0008, r.baseRadius), Math.max(0.0006, r.radius), r.order === 0 ? 7 : 5, [tCol[0],tCol[1],tCol[2],1], 6.0);
      }

      const addBlade3D = (arr, px, py, pz, fwd, side, up, len, widthMul, shape, colRgb) => {
        const steps = shape === 'lobed' ? 7 : 5, col = [colRgb[0], colRgb[1], colRgb[2], 1];
        let prevM = null, prevL = null, prevR = null;
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          let wFrac = Math.pow(Math.sin(u * Math.PI), 0.78) * 0.42;
          if (shape === 'lobed') wFrac = Math.sin(u * Math.PI) * (0.34 + 0.17 * Math.sin(u * Math.PI * 5.0));
          else if (shape === 'lanceolate') wFrac = Math.sin(u * Math.PI) * 0.24;
          else if (shape === 'willow') wFrac = Math.sin(u * Math.PI) * 0.14;
          else if (shape === 'cotyledon') wFrac = Math.pow(Math.sin(u * Math.PI), 0.58) * 0.50;
          const halfW = len * wFrac * widthMul, dist = u * len, arch = Math.sin(u * Math.PI) * len * 0.08 - u * u * len * 0.24, fold = halfW * 0.24;
          const curM = [px+fwd[0]*dist+up[0]*arch, py+fwd[1]*dist+up[1]*arch, pz+fwd[2]*dist+up[2]*arch];
          const curL = [curM[0]-side[0]*halfW+up[0]*fold, curM[1]-side[1]*halfW+up[1]*fold, curM[2]-side[2]*halfW+up[2]*fold];
          const curR = [curM[0]+side[0]*halfW+up[0]*fold, curM[1]+side[1]*halfW+up[1]*fold, curM[2]+side[2]*halfW+up[2]*fold];
          if (prevM) {
            const nL = norm3([up[0]+side[0]*0.26, up[1]+side[1]*0.26, up[2]+side[2]*0.26]), nR = norm3([up[0]-side[0]*0.26, up[1]-side[1]*0.26, up[2]-side[2]*0.26]);
            pushTri(arr, prevM, nL, prevL, nL, curL, nL, col, 7.0); pushTri(arr, prevM, nL, curL, nL, curM, nL, col, 7.0);
            pushTri(arr, prevM, nR, curM, nR, curR, nR, col, 7.0); pushTri(arr, prevM, nR, curR, nR, prevR, nR, col, 7.0);
          }
          prevM = curM; prevL = curL; prevR = curR;
        }
      };
      const addLeaf3D = (arr, bx, by, bz, azim, pitch, leafLen, leafShape, colRgb, petRgb) => {
        const fwd = norm3([Math.cos(azim)*Math.cos(pitch), Math.sin(pitch), Math.sin(azim)*Math.cos(pitch)]);
        const side = norm3(cross3(fwd, [0,1,0])), up = norm3(cross3(side, fwd)), petCol = [petRgb[0], petRgb[1], petRgb[2], 1];
        if (leafShape === 'needle') {
          for (let k = 0; k < 5; k++) {
            const a = azim + (k - 2) * 0.36, p = pitch + (k % 2 === 0 ? 0.14 : -0.06);
            const nf = norm3([Math.cos(a)*Math.cos(p), Math.sin(p), Math.sin(a)*Math.cos(p)]), nLen = leafLen * (0.78 + (k % 3) * 0.12), rB = Math.max(0.0007, leafLen * 0.032);
            addTube(arr, bx, by, bz, bx+nf[0]*nLen, by+nf[1]*nLen, bz+nf[2]*nLen, rB, rB*0.15, 4, [colRgb[0],colRgb[1],colRgb[2],1], 7.0);
          }
          return;
        }
        const petLen = leafLen * 0.28, px = bx + fwd[0]*petLen, py = by + fwd[1]*petLen, pz = bz + fwd[2]*petLen;
        addTube(arr, bx, by, bz, px, py, pz, Math.max(0.0006, leafLen * 0.03), Math.max(0.0005, leafLen * 0.02), 4, petCol, 0.0);
        addBlade3D(arr, px, py, pz, fwd, side, up, leafLen, 1.0, leafShape, colRgb);
      };

      const heightM = Math.max(0.05, sim.metrics.heightM), use3DLeaves = sim.stageIndex <= 4;
      const isBronzeFlush = !!(sp.foliage && sp.foliage.bronzeFlush), isOrchardFruit = sp.id === 'mango' || sp.id === 'orange' || sp.id === 'apple';
      const fruitCol = hexToRgb01((sp.foliage && sp.foliage.colors && sp.foliage.colors.fruit) || '#e86f25');
      const fCols = (sp.foliage && sp.foliage.colors) || {};
      const cLeafSpring = hexToRgb01(fCols.springLeaf || '#7dc23f'), cLeafSum = hexToRgb01(fCols.summerLeaf || '#2f6d28');
      const cLeafAut1 = hexToRgb01(fCols.autumnEarly || '#d99b26'), cLeafAut2 = hexToRgb01(fCols.autumnPeak || '#c2571a');
      const leafShape = (sp.foliage && sp.foliage.leafShape) || 'elliptic', sunDir = norm3([sim.env.sunDirX, sim.env.sunDirY, sim.env.sunDirZ]);
      const corners = [[-0.5,-0.5], [0.5,-0.5], [0.5,0.5], [-0.5,-0.5], [0.5,0.5], [-0.5,0.5]];
      const uvsLocal = [[0,1], [1,1], [1,0], [0,1], [1,0], [0,0]];
      const pushBillboard = (cx, cy, cz, size, tileCol, tileRow, rot, phase, lit) => {
        const tx = tileCol * 0.25, ty = tileRow * 0.5;
        for (let v = 0; v < 6; v++) billData.push(cx, cy, cz, corners[v][0], corners[v][1], tx + uvsLocal[v][0]*0.246 + 0.002, ty + uvsLocal[v][1]*0.494 + 0.003, size, rot, phase, lit);
      };

      for (let i = 0; i < sim.cotyledons.length; i++) {
        const cot = sim.cotyledons[i]; if (!cot.alive || cot.openProgress <= 0.04) continue;
        addLeaf3D(meshData, cot.x, cot.y, cot.z, cot.side < 0 ? Math.PI : 0, lerp(1.18, 0.16, cot.openProgress), cot.sizeM * (0.55 + 0.75 * cot.openProgress) * 1.25, 'cotyledon', [0.46,0.74,0.25], [0.38,0.62,0.22]);
      }

      const crownY = heightM * 0.68;
      for (let i = 0; i < sim.nodes.length; i++) {
        const n = sim.nodes[i]; if (!n.alive) continue;
        const bRgb = n.lignification < 0.45 ? mixRgb(herbCol, youngCol, n.lignification / 0.45) : mixRgb(youngCol, matCol, (n.lignification - 0.45) / 0.55);
        const bCol = [bRgb[0], bRgb[1], bRgb[2], 1], bMat = n.lignification > 0.45 ? barkMode : 0.0;
        const minTwigR = use3DLeaves ? 0.001 : Math.max(0.0012, heightM * 0.0016), r0 = Math.max(minTwigR * 1.15, n.baseRadius), r1 = Math.max(minTwigR, n.radius);
        addTube(meshData, n.baseX, n.baseY, n.baseZ, n.x, n.y, n.z, r0, r1, n.order === 0 ? 10 : n.order === 1 ? 7 : 5, bCol, bMat);
        if (n.order === 0 && n.depth === 0 && r0 > 0.025) {
          const buttStr = (sp.architecture && sp.architecture.buttressStrength) || 0.35;
          const flareH = Math.min(n.length * 0.65, r0 * (2.6 + buttStr * 1.4));
          addTube(meshData, n.baseX, Math.min(0, n.baseY) - 0.02, n.baseZ, n.baseX + n.dx*flareH, Math.max(0.02, n.baseY) + n.dy*flareH, n.baseZ + n.dz*flareH, r0*(1.28+buttStr*0.46), r0*1.01, 10, bCol, bMat);
        }
        if (n.cauliClusters && n.cauliClusters.length > 0) {
          const u = norm3(cross3([n.dx, n.dy, n.dz], Math.abs(n.dy) < 0.9 ? [0,1,0] : [1,0,0])), v = norm3(cross3([n.dx, n.dy, n.dz], u));
          for (let k = 0; k < n.cauliClusters.length; k++) {
            const cl = n.cauliClusters[k], px = lerp(n.baseX, n.x, cl.t), py = lerp(n.baseY, n.y, cl.t), pz = lerp(n.baseZ, n.z, cl.t), rBark = lerp(r0, r1, cl.t);
            const ox = Math.cos(cl.azim)*u[0]+Math.sin(cl.azim)*v[0], oy = Math.cos(cl.azim)*u[1]+Math.sin(cl.azim)*v[1], oz = Math.cos(cl.azim)*u[2]+Math.sin(cl.azim)*v[2];
            if (cl.hasFlower && cl.flowerProgress > 0.05) {
              const fs = clamp(rBark * 1.35 + 0.06, 0.08, 0.22) * (0.45 + 0.55 * cl.flowerProgress);
              pushBillboard(px+ox*(rBark+fs*0.18), py+oy*(rBark+fs*0.18), pz+oz*(rBark+fs*0.18), fs, 1, 1, cl.azim, k, 0.95);
            }
            if (cl.hasFruit && cl.fruitProgress > 0.05) {
              const br = clamp(rBark * 0.14 + 0.008, 0.013, 0.026) * (0.45 + 0.55 * cl.fruitProgress);
              addEllipsoid(meshData, px+ox*(rBark+br*0.45), py+oy*(rBark+br*0.45), pz+oz*(rBark+br*0.45), br, br, br, [0.16,0.05,0.24,1], 5.0, 7, 5);
            }
          }
        }
        if (n.leaves && n.leaves.length > 0) {
          const maturityBoost = clamp(2.1 + Math.pow(heightM / 11, 0.55) * 4.0, 2.1, 5.8) * ((sp.foliage && sp.foliage.clusterScale) || 1.0);
          for (let j = 0; j < n.leaves.length; j++) {
            const lf = n.leaves[j], bx = lerp(n.baseX, n.x, lf.t), by = lerp(n.baseY, n.y, lf.t), bz = lerp(n.baseZ, n.z, lf.t);
            if (lf.attached && lf.maturity > 0.04) {
              if (use3DLeaves) {
                let lRgb = lf.chlorophyll < 0.42 ? cLeafAut2 : lf.chlorophyll < 0.78 ? mixRgb(cLeafAut2, cLeafAut1, (lf.chlorophyll-0.42)/0.36) : (lf.maturity < 0.55 || (isBronzeFlush && sim.env.seasonIndex === 0 && lf.tile === 0)) ? cLeafSpring : mixRgb(cLeafSum, cLeafSpring, 0.25);
                addLeaf3D(meshData, bx, by, bz, lf.azim, clamp(0.32 + lf.rot * 0.28, -0.10, 0.78), clamp(lf.sizeM * (0.38 + 0.62 * lf.maturity) * (sim.stageIndex <= 2 ? 0.65 : sim.stageIndex === 3 ? 0.95 : 1.35), 0.014, 0.28), leafShape, lRgb, herbCol);
              } else {
                const spOff = clamp(lf.spread * 0.26, 0.02, 0.14), lx = bx + Math.cos(lf.azim)*spOff, ly = by + (sp.id === 'pine' ? 0.06 : lf.rot*0.06), lz = bz + Math.sin(lf.azim)*spOff;
                const lit = clamp((0.46 + dot3(norm3([lx, (ly - crownY)*1.15 + 0.4, lz]), sunDir)*0.54) * (0.45 + 0.55*n.light), 0.12, 1.0);
                const tileCol = lf.chlorophyll < 0.42 ? 3 : lf.chlorophyll < 0.78 ? 2 : (lf.maturity < 0.48 || (isBronzeFlush && sim.env.seasonIndex === 0 && lf.tile === 0)) ? 0 : 1;
                pushBillboard(lx, ly, lz, lf.sizeM * (0.35 + 0.65 * lf.maturity) * maturityBoost, tileCol, 0, lf.rot, lf.phase, lit);
              }
            }
            const out = norm3([bx, Math.max(0.1, by - crownY), bz]), litB = clamp((0.48 + dot3(out, sunDir)*0.52)*(0.45 + 0.55*n.light), 0.14, 1.0);
            if (lf.hasFlower && lf.flowerProgress > 0.04) {
              pushBillboard(bx + out[0]*0.14, by + 0.10, bz + out[2]*0.14, lf.sizeM*(0.38+0.62*lf.flowerProgress)*maturityBoost*((sp.id==='ipe'||sp.id==='cherry'||sp.id==='flamboyant')?1.05:0.65), 1, 1, lf.rot, lf.phase, clamp(litB+0.25, 0, 1));
            }
            if (lf.hasFruit && lf.fruitProgress > 0.05) {
              const fx = bx + out[0]*(isOrchardFruit?0.12:0.08), fy = by - (isOrchardFruit?0.06:0.05), fz = bz + out[2]*(isOrchardFruit?0.12:0.08);
              if (isOrchardFruit) {
                const fr = clamp((sp.id==='mango'?0.056:0.046)*(0.45+0.55*lf.fruitProgress)*clamp(heightM/4.2,0.72,1.32), 0.028, 0.072);
                addEllipsoid(meshData, fx, fy, fz, fr, sp.id==='mango'?fr*1.38:fr*0.96, fr, [fruitCol[0],fruitCol[1],fruitCol[2],1], 5.0, 8, 6);
              } else {
                pushBillboard(fx, fy, fz, clamp(lf.sizeM*0.72*(0.4+0.6*lf.fruitProgress)*clamp(heightM/8,0.55,1.25), 0.045, 0.22), 3, 1, 0, lf.phase, clamp(litB+0.15, 0, 1));
              }
            }
          }
        }
      }

      if (!this.bufMesh) this.bufMesh = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bufMesh); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(meshData), gl.STATIC_DRAW); this.meshCount = meshData.length / 11;
      if (!this.bufRoots) this.bufRoots = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bufRoots); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(rootData), gl.STATIC_DRAW); this.rootCount = rootData.length / 11;
      if (!this.bufBills) this.bufBills = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, this.bufBills); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(billData), gl.STATIC_DRAW); this.billCount = billData.length / 11;

      const b = this._getBounds(sim), rootHalf = Math.max(sim.metrics.rootSpreadM*0.52, Math.max(Math.abs(b.minX), Math.abs(b.maxX), Math.abs(b.minZ), Math.abs(b.maxZ))*0.52);
      const needS = clamp(rootHalf + Math.max(0.032, heightM*0.12), 0.068, 5.2), needD = -clamp(sim.metrics.rootDepthM*1.15 + 0.025, 0.075, 5.5);
      if (Math.abs(needS - this._dioramaS) > this._dioramaS*0.08 || Math.abs(needD - this._dioramaD) > Math.abs(this._dioramaD)*0.08) this._buildDioramaBuffers(needS, needD);
      this._lastMeshVersion = sim.meshVersion; this._lastSpeciesId = sp.id;
    }

    render(sim, dtRealSec) {
      const gl = this.gl; if (!gl || (gl.isContextLost && gl.isContextLost())) return;
      if (this.canvas && this.canvas.clientWidth > 0 && this.canvas.clientHeight > 0 &&
          (this.canvas.clientWidth !== this.width || this.canvas.clientHeight !== this.height)) {
        this.resize();
      }
      this._time += dtRealSec || 0;
      if (this.camera.autoSpin && dtRealSec > 0) this.camera.yaw += dtRealSec * 0.34;

      if (this.camera.autoFrame) {
        const b = this._getBounds(sim), spanY = Math.max(0.11, b.maxY - b.minY), spanXZ = Math.max(0.11, Math.max(b.maxX - b.minX, b.maxZ - b.minZ));
        const goalH = Math.max(spanY * 0.64, spanXZ * 0.50, 0.095), goalY = (b.maxY + b.minY) * 0.47;
        const damp = dtRealSec > 0 ? (1 - Math.exp(-dtRealSec * 6.5)) : 1;
        this.camera.halfH = lerp(this.camera.halfH, goalH, damp);
        this.camera.targetY = lerp(this.camera.targetY, goalY, damp);
      }

      if (sim.meshVersion !== this._lastMeshVersion || sim.species.id !== this._lastSpeciesId) this._rebuildBuffers(sim);
      const hasCanopy = sim.metrics.heightM > 0.6;
      const seasonKey = sim.env.seasonIndex * 2 + (hasCanopy ? 1 : 0);
      if (seasonKey !== this._lastSeasonTex) {
        this._lastSeasonTex = seasonKey;
        this._updateTex(this.texMeadow, paintMeadowCanvas(sim.env.seasonIndex, hasCanopy));
      }

      this._updateMatrices();
      gl.viewport(0, 0, this.canvas.width, this.canvas.height);
      if (this.transparentBg) gl.clearColor(0, 0, 0, 0);
      else gl.clearColor(0.05, 0.06, 0.08, 1);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

      const loc = this._loc;

      if (!this.transparentBg) {
        gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.useProgram(this.progSky);
        if (sim.env.seasonIndex === 2) gl.uniform3f(loc.sky.uTopCol, 0.10, 0.12, 0.16);
        else gl.uniform3f(loc.sky.uTopCol, 0.06, 0.09, 0.13);
        gl.uniform3f(loc.sky.uMidCol, 0.10, 0.13, 0.17);
        gl.uniform3f(loc.sky.uBotCol, 0.07, 0.09, 0.10);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bufSky);
        this._setEnabledAttribs(loc.sky.mask);
        if (loc.sky.aPos >= 0) gl.vertexAttribPointer(loc.sky.aPos, 2, gl.FLOAT, false, 0, 0);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      }

      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
      const sunL = Math.hypot(sim.env.sunDirX, sim.env.sunDirY, sim.env.sunDirZ) || 1;
      const sunX = sim.env.sunDirX / sunL, sunY = sim.env.sunDirY / sunL, sunZ = sim.env.sunDirZ / sunL;
      const sp = sim.species;
      let barkPair = this._barkRgbCache[sp.id];
      if (!barkPair) {
        barkPair = {
          alt: hexToRgb01((sp.bark && sp.bark.highlightColor) || '#8a7662'),
          dark: hexToRgb01((sp.bark && sp.bark.deepFurrowColor) || '#2a1f18')
        };
        this._barkRgbCache[sp.id] = barkPair;
      }
      const barkAlt = barkPair.alt, barkDark = barkPair.dark;
      const barkScale = clamp(3.5 / Math.max(0.25, sim.metrics.heightM * 0.25), 0.65, 18.0);
      const uDorm = sim.env.controls.lockedSeason === 3 ? 0.85 : (sim.env.controls.lockedSeason === 2 ? 0.45 : 0.0);

      const bindSoilPass = () => {
        gl.useProgram(this.progSoil);
        gl.uniformMatrix4fv(loc.soil.uMVP, false, this._mvp);
        gl.uniform3f(loc.soil.uSunDir, sunX, sunY, sunZ);
        gl.activeTexture(gl.TEXTURE0);
        gl.uniform1i(loc.soil.uTex, 0);
        this._setEnabledAttribs(loc.soil.mask);
      };
      const drawSoilQuad = (buf, tex, alpha) => {
        gl.uniform1f(loc.soil.uAlpha, alpha);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        if (loc.soil.aPos >= 0) gl.vertexAttribPointer(loc.soil.aPos, 3, gl.FLOAT, false, 32, 0);
        if (loc.soil.aNorm >= 0) gl.vertexAttribPointer(loc.soil.aNorm, 3, gl.FLOAT, false, 32, 12);
        if (loc.soil.aUV >= 0) gl.vertexAttribPointer(loc.soil.aUV, 2, gl.FLOAT, false, 32, 24);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      };

      const zToCamX = -this._camFwd[0], zToCamY = -this._camFwd[1], zToCamZ = -this._camFwd[2];
      const backWalls = this._backWalls, frontWalls = this._frontWalls;
      backWalls.length = 0; frontWalls.length = 0;
      for (let i = 0; i < this.soilWalls.length; i++) {
        const w = this.soilWalls[i];
        const d = w.n[0] * zToCamX + w.n[1] * zToCamY + w.n[2] * zToCamZ;
        (d > 0 ? frontWalls : backWalls).push(w);
      }

      if (backWalls.length > 0) {
        bindSoilPass();
        for (let i = 0; i < backWalls.length; i++) drawSoilQuad(backWalls[i].buf, this.texSoil, 1.0);
      }

      if ((this.bufRoots && this.rootCount > 0) || (this.bufMesh && this.meshCount > 0)) {
        gl.useProgram(this.progMesh);
        gl.uniformMatrix4fv(loc.mesh.uMVP, false, this._mvp);
        gl.uniform3f(loc.mesh.uSunDir, sunX, sunY, sunZ);
        gl.uniform3f(loc.mesh.uCamPos, this._camPos[0], this._camPos[1], this._camPos[2]);
        gl.uniform3f(loc.mesh.uBarkAlt, barkAlt[0], barkAlt[1], barkAlt[2]);
        gl.uniform3f(loc.mesh.uBarkDark, barkDark[0], barkDark[1], barkDark[2]);
        gl.uniform1f(loc.mesh.uBarkScale, barkScale);
        gl.uniform1f(loc.mesh.uDormancy, uDorm);
        this._setEnabledAttribs(loc.mesh.mask);
        const drawMeshBuf = (buf, count) => {
          if (!buf || !count) return;
          gl.bindBuffer(gl.ARRAY_BUFFER, buf);
          if (loc.mesh.aPos >= 0) gl.vertexAttribPointer(loc.mesh.aPos, 3, gl.FLOAT, false, 44, 0);
          if (loc.mesh.aNorm >= 0) gl.vertexAttribPointer(loc.mesh.aNorm, 3, gl.FLOAT, false, 44, 12);
          if (loc.mesh.aCol >= 0) gl.vertexAttribPointer(loc.mesh.aCol, 4, gl.FLOAT, false, 44, 24);
          if (loc.mesh.aMat >= 0) gl.vertexAttribPointer(loc.mesh.aMat, 1, gl.FLOAT, false, 44, 40);
          gl.drawArrays(gl.TRIANGLES, 0, count);
        };
        drawMeshBuf(this.bufRoots, this.rootCount);
        drawMeshBuf(this.bufMesh, this.meshCount);
      }

      if (this.bufBills && this.billCount > 0 && this.texAtlas) {
        gl.useProgram(this.progBill);
        gl.uniformMatrix4fv(loc.bill.uMVP, false, this._mvp);
        gl.uniform3f(loc.bill.uCamRight, this._camRight[0], this._camRight[1], this._camRight[2]);
        gl.uniform3f(loc.bill.uCamUp, this._camUp[0], this._camUp[1], this._camUp[2]);
        gl.uniform1f(loc.bill.uTime, this._time);
        gl.uniform1f(loc.bill.uWind, sim.env.windCurrent || 0);
        gl.uniform1f(loc.bill.uDormancy, uDorm);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.texAtlas); gl.uniform1i(loc.bill.uTex, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bufBills);
        this._setEnabledAttribs(loc.bill.mask);
        const s = 44;
        if (loc.bill.aCenter >= 0) gl.vertexAttribPointer(loc.bill.aCenter, 3, gl.FLOAT, false, s, 0);
        if (loc.bill.aCorner >= 0) gl.vertexAttribPointer(loc.bill.aCorner, 2, gl.FLOAT, false, s, 12);
        if (loc.bill.aUV >= 0) gl.vertexAttribPointer(loc.bill.aUV, 2, gl.FLOAT, false, s, 20);
        if (loc.bill.aSize >= 0) gl.vertexAttribPointer(loc.bill.aSize, 1, gl.FLOAT, false, s, 28);
        if (loc.bill.aRot >= 0) gl.vertexAttribPointer(loc.bill.aRot, 1, gl.FLOAT, false, s, 32);
        if (loc.bill.aPhase >= 0) gl.vertexAttribPointer(loc.bill.aPhase, 1, gl.FLOAT, false, s, 36);
        if (loc.bill.aLit >= 0) gl.vertexAttribPointer(loc.bill.aLit, 1, gl.FLOAT, false, s, 40);
        gl.drawArrays(gl.TRIANGLES, 0, this.billCount);
      }

      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
      bindSoilPass();
      drawSoilQuad(this.bufMeadow, this.texMeadow, sim.stageIndex <= 2 ? 0.36 : 0.86);
      for (let i = 0; i < frontWalls.length; i++) drawSoilQuad(frontWalls[i].buf, this.texSoil, 0.38);

      const nPts = sim.fallingParticles.length;
      if (nPts > 0) {
        const needed = nPts * 8;
        if (this._ptsBuf.length < needed) this._ptsBuf = new Float32Array(needed);
        const ptsBuf = this._ptsBuf, dpr = this._getDpr(), ptSz = 8 * dpr;
        for (let i = 0; i < nPts; i++) {
          const p = sim.fallingParticles[i], rgb = hexToRgb01(p.color), o = i * 8;
          ptsBuf[o] = p.x; ptsBuf[o + 1] = p.y; ptsBuf[o + 2] = p.z;
          ptsBuf[o + 3] = rgb[0]; ptsBuf[o + 4] = rgb[1]; ptsBuf[o + 5] = rgb[2];
          ptsBuf[o + 6] = 0.92; ptsBuf[o + 7] = ptSz;
        }
        gl.useProgram(this.progPts);
        gl.uniformMatrix4fv(loc.pts.uMVP, false, this._mvp);
        gl.bindBuffer(gl.ARRAY_BUFFER, this.bufPts);
        gl.bufferData(gl.ARRAY_BUFFER, ptsBuf.subarray(0, needed), gl.DYNAMIC_DRAW);
        this._setEnabledAttribs(loc.pts.mask);
        if (loc.pts.aPos >= 0) gl.vertexAttribPointer(loc.pts.aPos, 3, gl.FLOAT, false, 32, 0);
        if (loc.pts.aCol >= 0) gl.vertexAttribPointer(loc.pts.aCol, 4, gl.FLOAT, false, 32, 12);
        if (loc.pts.aPtSize >= 0) gl.vertexAttribPointer(loc.pts.aPtSize, 1, gl.FLOAT, false, 32, 28);
        gl.drawArrays(gl.POINTS, 0, nPts);
      }
      gl.depthMask(true); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST);
    }

    dispose() {
      const gl = this.gl;
      if (!gl) return;
      [this.progSky, this.progMesh, this.progBill, this.progSoil, this.progPts].forEach(p => { if (p) gl.deleteProgram(p); });
      [this.bufSky, this.bufPts, this.bufMeadow, this.bufMesh, this.bufRoots, this.bufBills].forEach(b => { if (b) gl.deleteBuffer(b); });
      if (this.soilWalls) this.soilWalls.forEach(w => { if (w && w.buf) gl.deleteBuffer(w.buf); });
      [this.texSoil, this.texMeadow].forEach(t => { if (t) gl.deleteTexture(t); });
      Object.keys(this.atlasCache).forEach(k => { if (this.atlasCache[k]) gl.deleteTexture(this.atlasCache[k]); });
      this.atlasCache = {};
      this.gl = null;
    }
  }

  TreeSim.TreeRenderer3D = TreeRenderer3D;
})(typeof window !== 'undefined' ? window : globalThis);
