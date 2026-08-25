export interface MeatCut {
    id: string;
    name: string;
    nameRed: string;   // Parte en rojo del nombre (ej: "TOMA")
    nameWhite: string; // Parte en blanco del nombre (ej: "HAWK")
    file: string;
    scaleAdjust?: number;
    description: string;
    weight: string;
    price: string;
}

export const cuts: MeatCut[] = [
    {
        id: 'tomahawk',
        name: 'Tomahawk',
        nameRed: 'TOMA',
        nameWhite: 'HAWK',
        file: '/assets/3d/tomahawk/1_tomahawk_3d_crudo-v1.glb',
        scaleAdjust: 0.95,
        description: 'Imponente, jugoso y lleno de sabor. Nuestro Tomahawk es el corte premium por excelencia. Perfecto para compartir y disfrutar una experiencia única.',
        weight: '1.2 - 1.6 KG',
        price: '189.00'
    },
    {
        id: 'ribeye',
        name: 'Ribeye',
        nameRed: 'RIB',
        nameWhite: 'EYE',
        file: '/assets/3d/ribeye/1_ribeye_3d_crudo-v1.glb',
        scaleAdjust: 0.95,
        description: 'Exquisito corte con el marmoleo perfecto que garantiza una jugosidad, suavidad y sabor inigualables a la parrilla.',
        weight: '0.4 - 0.6 KG',
        price: '145.00'
    },
    {
        id: 'bife',
        name: 'Bife de Chorizo',
        nameRed: 'BIFE',
        nameWhite: ' DE CHORIZO',
        file: '/assets/3d/bife/1_bife_chorizo_3d_crudo-v1.glb',
        scaleAdjust: 1.0,
        description: 'El clásico lomo de res tierno y jugoso con una capa de grasa lateral que potencia su exquisito sabor.',
        weight: '0.3 - 0.5 KG',
        price: '120.00'
    },
    {
        id: 't_bone',
        name: 'T-Bone',
        nameRed: 'T-',
        nameWhite: 'BONE',
        file: '/assets/3d/t_bone/1_t_bone_3d_crudo-v1.glb',
        scaleAdjust: 0.95,
        description: 'Lo mejor de dos mundos: el tierno lomo fino y el sabroso bife angosto divididos por el emblemático hueso en forma de T.',
        weight: '0.5 - 0.7 KG',
        price: '165.00'
    },
    {
        id: 'picana',
        name: 'Picaña',
        nameRed: 'PICA',
        nameWhite: 'ÑA',
        file: '/assets/3d/picana/1_picana_3d_cruda-v1.glb',
        scaleAdjust: 0.95,
        description: 'El corte más popular de la parrilla sudamericana. Su gruesa capa de grasa le otorga una jugosidad extrema y sabor inmenso.',
        weight: '0.8 - 1.2 KG',
        price: '159.00'
    },
    {
        id: 'matambre',
        name: 'Matambre',
        nameRed: 'MATA',
        nameWhite: 'MBRE',
        file: '/assets/3d/entrana/1_entrana_3d_cruda-v1.glb',
        scaleAdjust: 0.95,
        description: 'Delicioso corte fino y sabroso, cocinado lentamente a las brasas para lograr una textura crocante por fuera y suave por dentro.',
        weight: '0.6 - 0.9 KG',
        price: '95.00'
    },
    {
        id: 'asado_tira',
        name: 'Asado de Tira',
        nameRed: 'ASADO',
        nameWhite: ' DE TIRA',
        file: '/assets/3d/asado_tira/1_asado_tira_3d_crudo-v1.glb',
        scaleAdjust: 0.95,
        description: 'Costillas cortadas transversalmente, ideales para cocción lenta a la parrilla liberando todo el sabor del hueso y la grasa infiltrada.',
        weight: '0.7 - 1.0 KG',
        price: '110.00'
    },
    {
        id: 'entrana',
        name: 'Entraña',
        nameRed: 'ENTRA',
        nameWhite: 'ÑA',
        file: '/assets/3d/entrana/1_entrana_3d_cruda-v1.glb',
        scaleAdjust: 0.95,
        description: 'Uno de los cortes favoritos de los parrilleros. Delgado, jugoso, de cocción rápida y sabor sumamente intenso y adictivo.',
        weight: '0.3 - 0.5 KG',
        price: '135.00'
    },
    {
        id: 'vacio',
        name: 'Vacío',
        nameRed: 'VA',
        nameWhite: 'CÍO',
        file: '/assets/3d/vacio/1_vacio_3d_crudo-v1.glb',
        scaleAdjust: 1.0,
        description: 'Un corte jugoso y fibroso cubierto por una membrana que, al dorarse, le da una textura crujiente y deliciosa increíble.',
        weight: '0.9 - 1.3 KG',
        price: '115.00'
    }
];