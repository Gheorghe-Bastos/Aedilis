import type {
    Account,
    Board,
    Card,
    Checklist,
    Column,
    Comment,
    Label,
    User,
} from "@/types"

const DAY_IN_MS = 24 * 60 * 60 * 1000
const HOUR_IN_MS = 60 * 60 * 1000

function momentAgo({ days = 0, hours = 0 }: { days?: number; hours?: number }) {
    return new Date(Date.now() - days * DAY_IN_MS - hours * HOUR_IN_MS).toISOString()
}

function deadlineIn(days: number) {
    const date = new Date()
    date.setDate(date.getDate() + days)
    date.setHours(12, 0, 0, 0)
    return date.toISOString()
}

function createChecklist(
    id: string,
    title: string,
    items: [text: string, done?: boolean][]
): Checklist {
    return {
        id,
        title,
        items: items.map(([text, done = false], index) => ({
            id: `${id}-item-${index + 1}`,
            text,
            done,
        })),
    }
}

function createComment(
    id: string,
    cardId: string,
    authorId: string,
    text: string,
    createdAt: string
): Comment {
    return { id, cardId, authorId, text, createdAt }
}

type CardSeed = Pick<Card, "id" | "columnId" | "order" | "title"> &
    Partial<Card>

function createCard(seed: CardSeed): Card {
    const timestamp = momentAgo({ days: 12 })
    return {
        description: undefined,
        labelIds: [],
        memberIds: [],
        deadline: undefined,
        checklists: [],
        comments: [],
        internalBoardId: null,
        createdAt: timestamp,
        updatedAt: momentAgo({ days: 1 }),
        ...seed,
    }
}

function createColumn(
    id: string,
    boardId: string,
    name: string,
    order: number,
    cards: Card[]
): Column {
    return { id, boardId, name, order, cards }
}

export const mockAccounts: Account[] = [
    {
        id: "user-1",
        name: "Ana Souza",
        email: "ana.souza@vilicus.app",
        initials: "AS",
        password: "vilicus123",
    },
    {
        id: "user-2",
        name: "Bruno Carvalho",
        email: "bruno.carvalho@vilicus.app",
        initials: "BC",
        password: "vilicus123",
    },
    {
        id: "user-3",
        name: "Carla Mendes",
        email: "carla.mendes@vilicus.app",
        initials: "CM",
        password: "vilicus123",
    },
    {
        id: "user-4",
        name: "Diego Rocha",
        email: "diego.rocha@vilicus.app",
        initials: "DR",
        password: "vilicus123",
    },
]

export const mockUsers: User[] = mockAccounts.map((account) => ({
    id: account.id,
    name: account.name,
    email: account.email,
    avatarUrl: account.avatarUrl,
    initials: account.initials,
}))

export const mockLabels: Label[] = [
    { id: "label-urgent", name: "Urgente", color: "bg-red-500 text-white" },
    { id: "label-bug", name: "Bug", color: "bg-orange-500 text-white" },
    { id: "label-design", name: "Design", color: "bg-violet-500 text-white" },
    { id: "label-backend", name: "Backend", color: "bg-blue-500 text-white" },
    { id: "label-frontend", name: "Frontend", color: "bg-emerald-500 text-white" },
    {
        id: "label-docs",
        name: "Documentação",
        color: "bg-amber-400 text-amber-950",
    },
    { id: "label-mobile", name: "Mobile", color: "bg-pink-500 text-white" },
    {
        id: "label-research",
        name: "Pesquisa",
        color: "bg-muted text-muted-foreground",
    },
]

export const mockBoards: Board[] = [
    {
        id: "board-product",
        name: "Planejamento do Produto",
        description:
            "Roadmap, descoberta e definição de prioridades do próximo trimestre.",
        ownerId: "user-1",
        memberIds: ["user-1", "user-2", "user-3", "user-4"],
        parentCardId: null,
        createdAt: momentAgo({ days: 45 }),
        updatedAt: momentAgo({ hours: 3 }),
        columns: [
            createColumn("col-product-backlog", "board-product", "Backlog", 0, [
                createCard({
                    id: "card-product-1",
                    columnId: "col-product-backlog",
                    order: 0,
                    title: "Definir métricas de sucesso do onboarding",
                    description:
                        "Mapear os eventos principais do primeiro acesso e estabelecer as metas de ativação para novos usuários.",
                    labelIds: ["label-research", "label-docs"],
                    memberIds: ["user-1", "user-3"],
                    deadline: deadlineIn(12),
                    checklists: [
                        createChecklist("check-product-1", "Etapas", [
                            ["Listar eventos do funil de ativação", true],
                            ["Validar definições com o time de dados", true],
                            ["Documentar no painel de métricas"],
                        ]),
                    ],
                    comments: [
                        createComment(
                            "comment-product-1",
                            "card-product-1",
                            "user-3",
                            "Compilei os eventos atuais no documento de descoberta.",
                            momentAgo({ days: 2, hours: 4 })
                        ),
                        createComment(
                            "comment-product-1b",
                            "card-product-1",
                            "user-1",
                            "Ótimo, vou revisar ainda hoje e adicionar as metas.",
                            momentAgo({ days: 1, hours: 2 })
                        ),
                    ],
                    createdAt: momentAgo({ days: 20 }),
                    updatedAt: momentAgo({ days: 1, hours: 2 }),
                }),
                createCard({
                    id: "card-product-2",
                    columnId: "col-product-backlog",
                    order: 1,
                    title: "Pesquisa com usuários beta",
                    description:
                        "Conduzir entrevistas com cinco usuários do programa beta para entender as principais fricções.",
                    labelIds: ["label-research"],
                    memberIds: ["user-3"],
                    deadline: deadlineIn(-2),
                    checklists: [
                        createChecklist("check-product-2", "Preparação", [
                            ["Selecionar participantes", true],
                            ["Criar roteiro de entrevista", true],
                            ["Agendar as sessões"],
                        ]),
                    ],
                    comments: [
                        createComment(
                            "comment-product-2",
                            "card-product-2",
                            "user-2",
                            "Podemos incluir uma pergunta sobre a organização das colunas?",
                            momentAgo({ days: 4 })
                        ),
                    ],
                    createdAt: momentAgo({ days: 18 }),
                    updatedAt: momentAgo({ days: 4 }),
                }),
            ]),
            createColumn("col-product-progress", "board-product", "Em Progresso", 1, [
                createCard({
                    id: "card-product-3",
                    columnId: "col-product-progress",
                    order: 0,
                    title: "Refatorar fluxo de autenticação",
                    description:
                        "Revisar o cadastro e o login para melhorar mensagens de erro, validação e segurança das sessões.",
                    labelIds: ["label-backend", "label-frontend", "label-urgent"],
                    memberIds: ["user-2", "user-4"],
                    deadline: deadlineIn(2),
                    checklists: [
                        createChecklist("check-product-3", "Backend", [
                            ["Criar endpoint de sessão", true],
                            ["Validar e-mail duplicado", true],
                            ["Padronizar respostas de erro"],
                        ]),
                        createChecklist("check-product-3b", "Frontend", [
                            ["Exibir erros de credenciais inválidas", true],
                            ["Adicionar estado de carregamento ao formulário"],
                        ]),
                    ],
                    comments: [
                        createComment(
                            "comment-product-3",
                            "card-product-3",
                            "user-4",
                            "Os endpoints já estão disponíveis no ambiente de desenvolvimento.",
                            momentAgo({ days: 3 })
                        ),
                        createComment(
                            "comment-product-3b",
                            "card-product-3",
                            "user-2",
                            "Comecei a integrar as mensagens de erro no formulário de login.",
                            momentAgo({ days: 1, hours: 5 })
                        ),
                        createComment(
                            "comment-product-3c",
                            "card-product-3",
                            "user-1",
                            "Lembrem-se de cobrir o cadastro com e-mail já existente.",
                            momentAgo({ hours: 8 })
                        ),
                    ],
                    internalBoardId: "board-auth-internal",
                    createdAt: momentAgo({ days: 14 }),
                    updatedAt: momentAgo({ hours: 8 }),
                }),
                createCard({
                    id: "card-product-4",
                    columnId: "col-product-progress",
                    order: 1,
                    title: "Documentar API de integração",
                    description:
                        "Escrever os guias de autenticação, quadros e cards para desenvolvedores parceiros.",
                    labelIds: ["label-docs", "label-backend"],
                    memberIds: ["user-2"],
                    deadline: deadlineIn(8),
                    checklists: [
                        createChecklist("check-product-4", "Documentação", [
                            ["Descrever autenticação", true],
                            ["Documentar endpoints de quadros"],
                            ["Adicionar exemplos de requisição"],
                        ]),
                    ],
                    createdAt: momentAgo({ days: 10 }),
                    updatedAt: momentAgo({ days: 2 }),
                }),
            ]),
            createColumn("col-product-review", "board-product", "Em Revisão", 2, [
                createCard({
                    id: "card-product-5",
                    columnId: "col-product-review",
                    order: 0,
                    title: "Nova tela de detalhes do card",
                    description:
                        "Validar o layout do painel lateral com descrição, etiquetas, membros, prazo, checklists e comentários.",
                    labelIds: ["label-design", "label-frontend"],
                    memberIds: ["user-3", "user-4"],
                    deadline: deadlineIn(1),
                    checklists: [
                        createChecklist("check-product-5", "Revisão de design", [
                            ["Aprovar hierarquia visual", true],
                            ["Validar estados vazios", true],
                            ["Conferir responsividade", true],
                        ]),
                    ],
                    comments: [
                        createComment(
                            "comment-product-5",
                            "card-product-5",
                            "user-3",
                            "Ajustei o espaçamento das seções e o contraste dos textos.",
                            momentAgo({ days: 1, hours: 6 })
                        ),
                    ],
                    createdAt: momentAgo({ days: 9 }),
                    updatedAt: momentAgo({ days: 1, hours: 6 }),
                }),
            ]),
            createColumn("col-product-done", "board-product", "Concluído", 3, [
                createCard({
                    id: "card-product-6",
                    columnId: "col-product-done",
                    order: 0,
                    title: "Kick-off do projeto",
                    description:
                        "Alinhar escopo, papéis e cronograma com todos os envolvidos.",
                    labelIds: ["label-docs"],
                    memberIds: ["user-1"],
                    deadline: deadlineIn(-10),
                    checklists: [
                        createChecklist("check-product-6", "Itens do kick-off", [
                            ["Apresentar objetivos do trimestre", true],
                            ["Definir responsáveis por área", true],
                            ["Registrar decisões da reunião", true],
                        ]),
                    ],
                    createdAt: momentAgo({ days: 30 }),
                    updatedAt: momentAgo({ days: 10 }),
                }),
            ]),
        ],
    },
    {
        id: "board-app",
        name: "Redesign do App",
        description:
            "Nova identidade visual e melhorias de usabilidade no aplicativo.",
        ownerId: "user-2",
        memberIds: ["user-1", "user-2", "user-3", "user-4"],
        parentCardId: null,
        createdAt: momentAgo({ days: 38 }),
        updatedAt: momentAgo({ days: 2 }),
        columns: [
            createColumn("col-app-todo", "board-app", "A Fazer", 0, [
                createCard({
                    id: "card-app-1",
                    columnId: "col-app-todo",
                    order: 0,
                    title: "Criar wireframes da home",
                    description:
                        "Explorar variações de layout para a tela inicial com foco em acesso rápido aos quadros.",
                    labelIds: ["label-design"],
                    memberIds: ["user-2", "user-3"],
                    deadline: deadlineIn(5),
                    checklists: [
                        createChecklist("check-app-1", "Wireframes", [
                            ["Rascunhar versão desktop", true],
                            ["Adaptar para telas pequenas"],
                            ["Revisar com o time"],
                        ]),
                    ],
                    comments: [
                        createComment(
                            "comment-app-1",
                            "card-app-1",
                            "user-3",
                            "Vou enviar duas propostas de navegação lateral.",
                            momentAgo({ days: 3, hours: 2 })
                        ),
                    ],
                    createdAt: momentAgo({ days: 16 }),
                    updatedAt: momentAgo({ days: 3, hours: 2 }),
                }),
                createCard({
                    id: "card-app-2",
                    columnId: "col-app-todo",
                    order: 1,
                    title: "Padronizar componentes de formulário",
                    description:
                        "Unificar estados de foco, erro e desabilitado nos campos de texto e seletores.",
                    labelIds: ["label-frontend", "label-design"],
                    memberIds: ["user-4"],
                    deadline: deadlineIn(-1),
                    checklists: [
                        createChecklist("check-app-2", "Componentes", [
                            ["Input de texto", true],
                            ["Campo de data", true],
                            ["Área de texto"],
                            ["Mensagens de erro"],
                        ]),
                    ],
                    createdAt: momentAgo({ days: 15 }),
                    updatedAt: momentAgo({ days: 2 }),
                }),
                createCard({
                    id: "card-app-3",
                    columnId: "col-app-todo",
                    order: 2,
                    title: "Testes de usabilidade com 5 usuários",
                    description:
                        "Sessões moderadas para avaliar a facilidade de mover cards entre colunas.",
                    labelIds: ["label-research"],
                    memberIds: ["user-1", "user-3"],
                    deadline: deadlineIn(15),
                    checklists: [
                        createChecklist("check-app-3", "Planejamento", [
                            ["Definir tarefas do teste"],
                            ["Recrutar participantes"],
                            ["Preparar ambiente de teste"],
                            ["Conduzir sessões"],
                            ["Consolidar aprendizados"],
                        ]),
                    ],
                    createdAt: momentAgo({ days: 8 }),
                    updatedAt: momentAgo({ days: 4 }),
                }),
            ]),
            createColumn("col-app-progress", "board-app", "Em Progresso", 1, [
                createCard({
                    id: "card-app-4",
                    columnId: "col-app-progress",
                    order: 0,
                    title: "Ajustar acessibilidade dos botões",
                    description:
                        "Garantir contraste adequado, foco visível e rótulos acessíveis em todos os botões de ícone.",
                    labelIds: ["label-frontend", "label-bug"],
                    memberIds: ["user-2"],
                    deadline: deadlineIn(3),
                    checklists: [
                        createChecklist("check-app-4", "Checklist de acessibilidade", [
                            ["Revisar contraste", true],
                            ["Adicionar aria-labels pendentes"],
                            ["Testar navegação por teclado"],
                        ]),
                    ],
                    comments: [
                        createComment(
                            "comment-app-4",
                            "card-app-4",
                            "user-1",
                            "Encontrei dois botões sem descrição acessível na barra lateral.",
                            momentAgo({ days: 1, hours: 3 })
                        ),
                    ],
                    createdAt: momentAgo({ days: 11 }),
                    updatedAt: momentAgo({ days: 1, hours: 3 }),
                }),
            ]),
            createColumn("col-app-done", "board-app", "Concluído", 2, [
                createCard({
                    id: "card-app-5",
                    columnId: "col-app-done",
                    order: 0,
                    title: "Publicar guia de estilo",
                    description:
                        "Documentar cores, tipografia, espaçamentos e componentes base do redesign.",
                    labelIds: ["label-docs", "label-design"],
                    memberIds: ["user-3"],
                    deadline: deadlineIn(-7),
                    checklists: [
                        createChecklist("check-app-5", "Guia de estilo", [
                            ["Paleta de cores", true],
                            ["Tipografia", true],
                            ["Componentes", true],
                        ]),
                    ],
                    comments: [
                        createComment(
                            "comment-app-5",
                            "card-app-5",
                            "user-2",
                            "Guia publicado e compartilhado com o time todo.",
                            momentAgo({ days: 7 })
                        ),
                    ],
                    createdAt: momentAgo({ days: 25 }),
                    updatedAt: momentAgo({ days: 7 }),
                }),
            ]),
        ],
    },
    {
        id: "board-sprint",
        name: "Sprint 12 — Novembro",
        description: "Acompanhamento das entregas da sprint atual.",
        ownerId: "user-1",
        memberIds: ["user-1", "user-2", "user-4"],
        parentCardId: null,
        createdAt: momentAgo({ days: 10 }),
        updatedAt: momentAgo({ hours: 5 }),
        columns: [
            createColumn("col-sprint-todo", "board-sprint", "A Fazer", 0, [
                createCard({
                    id: "card-sprint-1",
                    columnId: "col-sprint-todo",
                    order: 0,
                    title: "Corrigir erro ao mover cards",
                    description:
                        "Ao mover um card para uma coluna vazia, a ordem dos cards é recalculada incorretamente.",
                    labelIds: ["label-bug", "label-frontend"],
                    memberIds: ["user-4"],
                    deadline: deadlineIn(-3),
                    checklists: [
                        createChecklist("check-sprint-1", "Investigação", [
                            ["Reproduzir o erro com coluna vazia", true],
                            ["Corrigir cálculo de ordem"],
                        ]),
                    ],
                    comments: [
                        createComment(
                            "comment-sprint-1",
                            "card-sprint-1",
                            "user-4",
                            "Consegui reproduzir o problema no quadro de testes.",
                            momentAgo({ days: 2 })
                        ),
                        createComment(
                            "comment-sprint-1b",
                            "card-sprint-1",
                            "user-1",
                            "Prioridade alta, isso trava a revisão da sprint.",
                            momentAgo({ days: 1, hours: 4 })
                        ),
                    ],
                    createdAt: momentAgo({ days: 8 }),
                    updatedAt: momentAgo({ days: 1, hours: 4 }),
                }),
                createCard({
                    id: "card-sprint-2",
                    columnId: "col-sprint-todo",
                    order: 1,
                    title: "Implementar filtro por etiqueta",
                    description:
                        "Permitir filtrar os cards de um quadro por uma ou mais etiquetas.",
                    labelIds: ["label-frontend"],
                    memberIds: ["user-2"],
                    deadline: deadlineIn(3),
                    checklists: [
                        createChecklist("check-sprint-2", "Filtro por etiqueta", [
                            ["Criar seletor de etiquetas", true],
                            ["Aplicar filtro na listagem de cards"],
                            ["Salvar preferência na sessão"],
                        ]),
                    ],
                    createdAt: momentAgo({ days: 7 }),
                    updatedAt: momentAgo({ days: 3 }),
                }),
            ]),
            createColumn("col-sprint-progress", "board-sprint", "Em Progresso", 1, [
                createCard({
                    id: "card-sprint-3",
                    columnId: "col-sprint-progress",
                    order: 0,
                    title: "Criar endpoint de comentários",
                    description:
                        "Disponibilizar criação e listagem de comentários em ordem cronológica para os cards.",
                    labelIds: ["label-backend"],
                    memberIds: ["user-2"],
                    deadline: deadlineIn(6),
                    checklists: [
                        createChecklist("check-sprint-3", "Endpoint", [
                            ["Modelar comentário", true],
                            ["Criar rota de listagem", true],
                            ["Adicionar validação de texto"],
                        ]),
                    ],
                    comments: [
                        createComment(
                            "comment-sprint-3",
                            "card-sprint-3",
                            "user-2",
                            "A rota de listagem já está respondendo com autor e data.",
                            momentAgo({ days: 1 })
                        ),
                    ],
                    createdAt: momentAgo({ days: 6 }),
                    updatedAt: momentAgo({ days: 1 }),
                }),
                createCard({
                    id: "card-sprint-4",
                    columnId: "col-sprint-progress",
                    order: 1,
                    title: "Revisar permissões de quadro",
                    description:
                        "Garantir que apenas membros do quadro consigam criar, editar e excluir colunas e cards.",
                    labelIds: ["label-backend", "label-bug"],
                    memberIds: ["user-1", "user-4"],
                    deadline: deadlineIn(1),
                    checklists: [
                        createChecklist("check-sprint-4", "Permissões", [
                            ["Mapear regras por ação", true],
                            ["Aplicar verificação nas rotas de escrita", true],
                            ["Adicionar testes de acesso negado", true],
                            ["Revisar mensagens de erro"],
                        ]),
                    ],
                    createdAt: momentAgo({ days: 5 }),
                    updatedAt: momentAgo({ hours: 12 }),
                }),
            ]),
            createColumn("col-sprint-review", "board-sprint", "Em Revisão", 2, [
                createCard({
                    id: "card-sprint-5",
                    columnId: "col-sprint-review",
                    order: 0,
                    title: "Melhorar mensagens de erro no login",
                    description:
                        "Substituir mensagens genéricas por textos claros para credenciais inválidas e e-mail já cadastrado.",
                    labelIds: ["label-frontend", "label-bug"],
                    memberIds: ["user-1"],
                    deadline: deadlineIn(-1),
                    checklists: [
                        createChecklist("check-sprint-5", "Mensagens", [
                            ["Credenciais inválidas"],
                            ["E-mail já cadastrado"],
                        ]),
                    ],
                    createdAt: momentAgo({ days: 4 }),
                    updatedAt: momentAgo({ hours: 20 }),
                }),
            ]),
            createColumn("col-sprint-done", "board-sprint", "Concluído", 3, [
                createCard({
                    id: "card-sprint-6",
                    columnId: "col-sprint-done",
                    order: 0,
                    title: "Atualizar dependências do projeto",
                    description:
                        "Atualizar pacotes principais e corrigir avisos de segurança.",
                    labelIds: ["label-backend"],
                    memberIds: ["user-4"],
                    deadline: deadlineIn(-5),
                    checklists: [
                        createChecklist("check-sprint-6", "Dependências", [
                            ["Atualizar pacotes", true],
                            ["Rodar testes", true],
                            ["Validar build de produção", true],
                        ]),
                    ],
                    createdAt: momentAgo({ days: 9 }),
                    updatedAt: momentAgo({ days: 5 }),
                }),
            ]),
        ],
    },
    {
        id: "board-marketing",
        name: "Marketing 2026",
        description: "Campanhas, conteúdo e lançamento do Vilicus.",
        ownerId: "user-3",
        memberIds: ["user-1", "user-3"],
        parentCardId: null,
        createdAt: momentAgo({ days: 26 }),
        updatedAt: momentAgo({ days: 2 }),
        columns: [
            createColumn("col-marketing-ideas", "board-marketing", "Ideias", 0, [
                createCard({
                    id: "card-marketing-1",
                    columnId: "col-marketing-ideas",
                    order: 0,
                    title: "Roteiro do vídeo de lançamento",
                    description:
                        "Vídeo curto mostrando a criação de um quadro, de colunas e de cards com quadro interno.",
                    labelIds: ["label-research", "label-design"],
                    memberIds: ["user-3"],
                    deadline: deadlineIn(9),
                    checklists: [
                        createChecklist("check-marketing-1", "Roteiro", [
                            ["Definir gancho inicial", true],
                            ["Escrever cenas do produto", true],
                            ["Selecionar trilha sonora"],
                            ["Revisar texto final"],
                        ]),
                    ],
                    comments: [
                        createComment(
                            "comment-marketing-1",
                            "card-marketing-1",
                            "user-1",
                            "Sugiro destacar o quadro interno no final do vídeo.",
                            momentAgo({ days: 2, hours: 5 })
                        ),
                    ],
                    createdAt: momentAgo({ days: 12 }),
                    updatedAt: momentAgo({ days: 2, hours: 5 }),
                }),
            ]),
            createColumn("col-marketing-progress", "board-marketing", "Em Produção", 1, [
                createCard({
                    id: "card-marketing-2",
                    columnId: "col-marketing-progress",
                    order: 0,
                    title: "Post sobre gestão visual de tarefas",
                    description:
                        "Artigo para o blog com dicas práticas de organização usando quadros e etiquetas.",
                    labelIds: ["label-docs"],
                    memberIds: ["user-1"],
                    deadline: deadlineIn(2),
                    checklists: [
                        createChecklist("check-marketing-2", "Produção do post", [
                            ["Escrever introdução", true],
                            ["Revisar exemplos visuais"],
                            ["Agendar publicação"],
                        ]),
                    ],
                    createdAt: momentAgo({ days: 6 }),
                    updatedAt: momentAgo({ days: 1 }),
                }),
                createCard({
                    id: "card-marketing-3",
                    columnId: "col-marketing-progress",
                    order: 1,
                    title: "Landing page do produto",
                    description:
                        "Página de apresentação com benefícios, capturas de tela e formulário de cadastro.",
                    labelIds: ["label-design", "label-frontend"],
                    memberIds: ["user-3", "user-4"],
                    deadline: deadlineIn(7),
                    checklists: [
                        createChecklist("check-marketing-3", "Landing page", [
                            ["Definir textos principais", true],
                            ["Montar seção de benefícios", true],
                            ["Adicionar provas sociais"],
                            ["Revisar formulário de cadastro"],
                            ["Testar em dispositivos móveis"],
                        ]),
                    ],
                    comments: [
                        createComment(
                            "comment-marketing-3",
                            "card-marketing-3",
                            "user-4",
                            "A primeira versão da página já está publicada em homologação.",
                            momentAgo({ days: 1, hours: 8 })
                        ),
                    ],
                    createdAt: momentAgo({ days: 14 }),
                    updatedAt: momentAgo({ days: 1, hours: 8 }),
                }),
            ]),
            createColumn("col-marketing-done", "board-marketing", "Publicado", 2, [
                createCard({
                    id: "card-marketing-4",
                    columnId: "col-marketing-done",
                    order: 0,
                    title: "Newsletter de boas-vindas",
                    description:
                        "Sequência de e-mails para apresentar o Vilicus aos novos usuários.",
                    labelIds: ["label-docs"],
                    memberIds: ["user-1"],
                    deadline: deadlineIn(-4),
                    checklists: [
                        createChecklist("check-marketing-4", "Newsletter", [
                            ["Redigir e-mail de boas-vindas", true],
                            ["Configurar disparo", true],
                        ]),
                    ],
                    createdAt: momentAgo({ days: 18 }),
                    updatedAt: momentAgo({ days: 4 }),
                }),
            ]),
        ],
    },
    {
        id: "board-auth-internal",
        name: "Refatoração de Autenticação",
        description:
            'Quadro interno vinculado ao card "Refatorar fluxo de autenticação".',
        ownerId: "user-1",
        memberIds: ["user-1", "user-2", "user-4"],
        parentCardId: "card-product-3",
        createdAt: momentAgo({ days: 5 }),
        updatedAt: momentAgo({ days: 1 }),
        columns: [
            createColumn("col-auth-todo", "board-auth-internal", "A Fazer", 0, [
                createCard({
                    id: "card-auth-1",
                    columnId: "col-auth-todo",
                    order: 0,
                    title: "Mapear fluxos de login atuais",
                    description:
                        "Levantar telas, endpoints e regras existentes antes de alterar o fluxo.",
                    labelIds: ["label-research", "label-backend"],
                    memberIds: ["user-2"],
                    deadline: deadlineIn(4),
                    checklists: [
                        createChecklist("check-auth-1", "Mapeamento", [
                            ["Listar telas atuais", true],
                            ["Documentar chamadas de API"],
                            ["Identificar pontos de falha"],
                        ]),
                    ],
                    comments: [
                        createComment(
                            "comment-auth-1",
                            "card-auth-1",
                            "user-2",
                            "O cadastro atual não valida e-mail duplicado no front-end.",
                            momentAgo({ days: 2 })
                        ),
                    ],
                    createdAt: momentAgo({ days: 4 }),
                    updatedAt: momentAgo({ days: 2 }),
                }),
                createCard({
                    id: "card-auth-2",
                    columnId: "col-auth-todo",
                    order: 1,
                    title: "Definir novos contratos de API",
                    description:
                        "Padronizar payloads de cadastro, login e restauração de sessão.",
                    labelIds: ["label-backend", "label-docs"],
                    memberIds: ["user-2", "user-4"],
                    deadline: deadlineIn(6),
                    checklists: [
                        createChecklist("check-auth-2", "Contratos", [
                            ["Definir payload de cadastro"],
                            ["Definir respostas de erro"],
                        ]),
                    ],
                    createdAt: momentAgo({ days: 3 }),
                    updatedAt: momentAgo({ days: 1 }),
                }),
            ]),
            createColumn(
                "col-auth-progress",
                "board-auth-internal",
                "Em Progresso",
                1,
                [
                    createCard({
                        id: "card-auth-3",
                        columnId: "col-auth-progress",
                        order: 0,
                        title: "Implementar login com e-mail e senha",
                        description:
                            "Criar a tela de login, validar credenciais e persistir a sessão do usuário.",
                        labelIds: ["label-backend", "label-frontend", "label-urgent"],
                        memberIds: ["user-2", "user-4"],
                        deadline: deadlineIn(1),
                        checklists: [
                            createChecklist("check-auth-3", "Login", [
                                ["Criar rota de autenticação", true],
                                ["Integrar formulário de login", true],
                                ["Persistir sessão no navegador"],
                            ]),
                            createChecklist("check-auth-3b", "Testes", [
                                ["Credenciais válidas", true],
                                ["Credenciais inválidas"],
                            ]),
                        ],
                        comments: [
                            createComment(
                                "comment-auth-3",
                                "card-auth-3",
                                "user-4",
                                "A rota de login está pronta e retornando o token da sessão.",
                                momentAgo({ days: 1, hours: 3 })
                            ),
                            createComment(
                                "comment-auth-3b",
                                "card-auth-3",
                                "user-2",
                                "Vou ligar o formulário à rota hoje à tarde.",
                                momentAgo({ hours: 6 })
                            ),
                        ],
                        createdAt: momentAgo({ days: 4 }),
                        updatedAt: momentAgo({ hours: 6 }),
                    }),
                ]
            ),
            createColumn("col-auth-done", "board-auth-internal", "Concluído", 2, [
                createCard({
                    id: "card-auth-4",
                    columnId: "col-auth-done",
                    order: 0,
                    title: "Configurar testes de autenticação",
                    description:
                        "Preparar a base de testes automatizados para os fluxos de cadastro e login.",
                    labelIds: ["label-backend"],
                    memberIds: ["user-4"],
                    deadline: deadlineIn(-1),
                    checklists: [
                        createChecklist("check-auth-4", "Testes", [
                            ["Configurar ambiente de testes", true],
                            ["Criar caso base de login", true],
                        ]),
                    ],
                    createdAt: momentAgo({ days: 5 }),
                    updatedAt: momentAgo({ days: 1 }),
                }),
            ]),
        ],
    },
]

export function getUserById(userId: string) {
    return mockUsers.find((user) => user.id === userId)
}

export function getLabelById(labelId: string) {
    return mockLabels.find((label) => label.id === labelId)
}

export function getBoardById(boardId: string) {
    return mockBoards.find((board) => board.id === boardId)
}

export function getCardById(cardId: string) {
    for (const board of mockBoards) {
        for (const column of board.columns) {
            const card = column.cards.find((item) => item.id === cardId)
            if (card) return card
        }
    }
    return undefined
}

export function getBoardsForUser(userId: string) {
    return mockBoards.filter(
        (board) =>
            !board.parentCardId &&
            (board.ownerId === userId || board.memberIds.includes(userId))
    )
}
