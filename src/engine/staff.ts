import { Club, SaveState, StaffMember, StaffRole, StaffState } from '../types/fm';

export interface StaffRoleMeta {
  role: StaffRole;
  title: string;
  shortTitle: string;
  keyAttr: string;
  secondaryAttr: string;
  impactLabel: (rating: number) => string;
  description: string;
}

export const STAFF_ROLE_META: Record<StaffRole, StaffRoleMeta> = {
  auxiliar: {
    role: 'auxiliar',
    title: 'Auxiliar Técnico',
    shortTitle: 'Auxiliar',
    keyAttr: 'Tática',
    secondaryAttr: 'Gestão',
    impactLabel: (r) => `+${r >= 16 ? 3 : r >= 12 ? 2 : r >= 8 ? 1 : 0}% familiaridade/sem.`,
    description: 'Acelera a assimilação tática do elenco e apoia na leitura do vestiário.',
  },
  preparador_fisico: {
    role: 'preparador_fisico',
    title: 'Preparador Físico',
    shortTitle: 'Prep. Físico',
    keyAttr: 'Condicionamento',
    secondaryAttr: 'Prevenção',
    impactLabel: (r) => `+${r >= 16 ? 3 : r >= 12 ? 2 : r >= 8 ? 1 : 0} cond./dia`,
    description: 'Melhora a recuperação física diária e a manutenção do ritmo de jogo.',
  },
  treinador_goleiros: {
    role: 'treinador_goleiros',
    title: 'Treinador de Goleiros',
    shortTitle: 'Goleiros',
    keyAttr: 'Defesas',
    secondaryAttr: 'Distribuição',
    impactLabel: (r) => `+${r >= 16 ? 12 : r >= 12 ? 8 : r >= 8 ? 4 : 0}% evol. GOL`,
    description: 'Potencializa o desenvolvimento técnico e reflexos dos goleiros do elenco.',
  },
  chefe_dm: {
    role: 'chefe_dm',
    title: 'Chefe do Dept. Médico',
    shortTitle: 'Chefe DM',
    keyAttr: 'Fisioterapia',
    secondaryAttr: 'Medicina Esp.',
    impactLabel: (r) => `-${r >= 16 ? 45 : r >= 12 ? 30 : r >= 8 ? 15 : 0}% risco de lesão`,
    description: 'Reduz lesões nos treinos e acelera a reabilitação de atletas no DM.',
  },
  chefe_olheiros: {
    role: 'chefe_olheiros',
    title: 'Chefe de Olheiros',
    shortTitle: 'Olheiros',
    keyAttr: 'Avaliação',
    secondaryAttr: 'Rede Global',
    impactLabel: (r) => `+${r >= 16 ? 15 : r >= 12 ? 10 : r >= 8 ? 5 : 0}% veloc. scout`,
    description: 'Agiliza as missões de observação e relatórios em todos os continentes.',
  },
  diretor_base: {
    role: 'diretor_base',
    title: 'Diretor da Base',
    shortTitle: 'Dir. Base',
    keyAttr: 'Trabalho Jovens',
    secondaryAttr: 'Potencial',
    impactLabel: (r) => `+${r >= 16 ? 14 : r >= 12 ? 9 : r >= 8 ? 4 : 0}% evol. Sub-20`,
    description: 'Acelera a evolução dos talentos das categorias de base Sub-20.',
  },
};

export const ALL_STAFF_ROLES: StaffRole[] = [
  'auxiliar',
  'preparador_fisico',
  'treinador_goleiros',
  'chefe_dm',
  'chefe_olheiros',
  'diretor_base',
];

const FIRST_NAMES_BR = [
  'Ricardo', 'Fernando', 'Maurício', 'Eduardo', 'Paulo', 'Cláudio', 'Roberto', 'Sérgio',
  'Marcelo', 'Renato', 'Gustavo', 'Alexandre', 'Rogério', 'Márcio', 'Fábio', 'André',
];
const LAST_NAMES_BR = [
  'Mendes', 'Almeida', 'Carvalho', 'Silveira', 'Ribeiro', 'Teixeira', 'Nogueira', 'Cavalcante',
  'Oliveira', 'Monteiro', 'Barros', 'Pinto', 'Azevedo', 'Barbosa', 'Fonseca', 'Rezende',
];
const FIRST_NAMES_INTL = [
  'Carlos', 'Javier', 'Matteo', 'Lorenzo', 'Thomas', 'Stefan', 'Rui', 'Tiago',
  'James', 'David', 'Olivier', 'Hendrik', 'Diego', 'Martín', 'Lukas', 'Marco',
];
const LAST_NAMES_INTL = [
  'Navarro', 'Bianchi', 'Richter', 'Ferreira', 'Laurent', 'Bakker', 'Morales', 'Serrano',
  'Bennett', 'Hughes', 'Fontana', 'Keller', 'Castro', 'Duarte', 'Vidal', 'Moreno',
];
const NATIONALITIES_INTL = ['Portugal', 'Espanha', 'Itália', 'Alemanha', 'Argentina', 'Uruguai', 'Inglaterra', 'Holanda', 'França'];

const SPECIALTIES: Record<StaffRole, string[]> = {
  auxiliar: ['Organização Defensiva', 'Transições Rápidas', 'Posse e Construção', 'Bola Parada'],
  preparador_fisico: ['Prevenção Muscular', 'Alta Intensidade', 'Recuperação Pós-Jogo', 'Pré-Temporada'],
  treinador_goleiros: ['Jogo com os Pés', 'Reflexos Curtos', 'Saídas Aéreas', 'Pênaltis'],
  chefe_dm: ['Reabilitação Acelerada', 'Biomecânica', 'Controle de Carga', 'Traumatologia'],
  chefe_olheiros: ['América do Sul', 'Europa Ocidental', 'Mercado Sub-21', 'Barganha e Livres'],
  diretor_base: ['Desenvolvimento Técnico', 'Transição Sub-20', 'Mentalidade Vencedora', 'Captação Regional'],
};

function hashStr(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.round(v)));
}

function makeStaffMember(
  club: Club,
  role: StaffRole,
  tierOffset: number,
  seedKey: string,
  isCandidate: boolean,
  seasonYear: number
): StaffMember {
  const h = hashStr(`${club.id}_${role}_${seedKey}`);
  const isBrazil = club.country === 'Brasil' && (h % 4 !== 0 || club.reputation < 78);
  const fList = isBrazil ? FIRST_NAMES_BR : FIRST_NAMES_INTL;
  const lList = isBrazil ? LAST_NAMES_BR : LAST_NAMES_INTL;
  const name = `${fList[h % fList.length]} ${lList[(h >>> 4) % lList.length]}`;
  const nationality = isBrazil ? 'Brasil' : NATIONALITIES_INTL[(h >>> 7) % NATIONALITIES_INTL.length];
  const age = 34 + ((h >>> 5) % 28);

  const baseRating = clamp(Math.round((club.reputation - 30) * 0.25) + 4 + tierOffset, 5, 20);
  const secondaryRating = clamp(baseRating + ((h % 5) - 2), 5, 20);
  const specs = SPECIALTIES[role];
  const specialty = specs[(h >>> 9) % specs.length];

  const baseWeekly = club.wageBudget > 0 ? club.wageBudget * 0.012 : 4500;
  const ratingMult = 0.55 + (baseRating / 20) * 1.1;
  const salary = Math.max(800, Math.round((baseWeekly * ratingMult) / 100) * 100);
  const hireFee = isCandidate ? Math.round(salary * (8 + baseRating * 0.8)) : 0;

  return {
    id: `staff_${role}_${h}_${isCandidate ? 'cand' : 'cur'}`,
    name,
    nationality,
    age,
    role,
    rating: baseRating,
    secondaryRating,
    salary,
    hireFee,
    contractUntil: seasonYear + 1 + (h % 3),
    specialty,
  };
}

export function generateStaffState(club: Club, seasonYear: number, currentDate: string): StaffState {
  const members = {} as Record<StaffRole, StaffMember>;
  const candidates = {} as Record<StaffRole, StaffMember[]>;

  ALL_STAFF_ROLES.forEach((role) => {
    members[role] = makeStaffMember(club, role, 0, `init_${seasonYear}`, false, seasonYear);
    candidates[role] = [
      makeStaffMember(club, role, 1, `cand1_${currentDate}`, true, seasonYear),
      makeStaffMember(club, role, 3, `cand2_${currentDate}`, true, seasonYear),
      makeStaffMember(club, role, 5, `cand3_${currentDate}`, true, seasonYear),
    ];
  });

  return {
    clubId: club.id,
    members,
    candidates,
    lastRefreshDate: currentDate,
  };
}

export function ensureStaffState(state: SaveState): StaffState {
  const club = state.clubs[state.manager.clubId];
  if (!state.staff || state.staff.clubId !== club.id) {
    state.staff = generateStaffState(club, state.seasonYear, state.currentDate);
  }
  return state.staff;
}

export function refreshStaffCandidates(state: SaveState): void {
  const club = state.clubs[state.manager.clubId];
  const staff = ensureStaffState(state);
  const stamp = `${state.currentDate}_${Math.floor(Math.random() * 9999)}`;
  ALL_STAFF_ROLES.forEach((role) => {
    staff.candidates[role] = [
      makeStaffMember(club, role, 0, `r1_${stamp}`, true, state.seasonYear),
      makeStaffMember(club, role, 2, `r2_${stamp}`, true, state.seasonYear),
      makeStaffMember(club, role, 4, `r3_${stamp}`, true, state.seasonYear),
    ];
  });
  staff.lastRefreshDate = state.currentDate;
}

export function getStaffBonuses(state: SaveState) {
  const members = state.staff?.members;
  if (!members || state.staff?.clubId !== state.manager.clubId) {
    return {
      famBonus: 0,
      recoveryBonus: 0,
      gkGrowthBonus: 0,
      injuryRiskMult: 1,
      extraHealChance: 0,
      scoutSpeedBonus: 0,
      youthGrowthBonus: 0,
    };
  }

  const aux = members.auxiliar?.rating || 10;
  const fis = members.preparador_fisico?.rating || 10;
  const gol = members.treinador_goleiros?.rating || 10;
  const dm = members.chefe_dm?.rating || 10;
  const olh = members.chefe_olheiros?.rating || 10;
  const bas = members.diretor_base?.rating || 10;

  return {
    famBonus: aux >= 16 ? 3 : aux >= 12 ? 2 : aux >= 8 ? 1 : 0,
    recoveryBonus: fis >= 16 ? 3 : fis >= 12 ? 2 : fis >= 8 ? 1 : 0,
    gkGrowthBonus: gol >= 16 ? 0.12 : gol >= 12 ? 0.08 : gol >= 8 ? 0.04 : 0,
    injuryRiskMult: dm >= 16 ? 0.55 : dm >= 12 ? 0.7 : dm >= 8 ? 0.85 : 1,
    extraHealChance: dm >= 16 ? 0.25 : dm >= 12 ? 0.15 : dm >= 8 ? 0.06 : 0,
    scoutSpeedBonus: olh >= 16 ? 15 : olh >= 12 ? 10 : olh >= 8 ? 5 : 0,
    youthGrowthBonus: bas >= 16 ? 0.14 : bas >= 12 ? 0.09 : bas >= 8 ? 0.04 : 0,
  };
}
