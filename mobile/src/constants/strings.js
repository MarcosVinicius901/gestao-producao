export const UNITS = [
  { value: 'un', label: 'Unidade', short: 'un' },
  { value: 'kg', label: 'Quilo (kg)', short: 'kg' },
  { value: 'g', label: 'Grama (g)', short: 'g' },
  { value: 'dz', label: 'Dúzia', short: 'dz' },
  { value: 'l', label: 'Litro', short: 'l' },
  { value: 'ml', label: 'Mililitro (ml)', short: 'ml' },
  { value: 'rolo', label: 'Rolo', short: 'rolos' },
  { value: 'pacote', label: 'Pacote', short: 'pct' },
  { value: 'saco', label: 'Saco', short: 'sacos' },
  { value: 'caixa', label: 'Caixa', short: 'cx' },
];

export const PRODUCT_TYPES = ['Roça e horta', 'Criação', 'Pesca', 'Extrativismo', 'Alimentos', 'Artesanato', 'Outro'];

export const PAYMENT_METHODS = [
  { value: 'dinheiro', label: 'Dinheiro', hint: 'Recebeu na mão', icon: 'cash-outline' },
  { value: 'pix', label: 'Pix', hint: 'Pelo celular', icon: 'qr-code-outline' },
  { value: 'cartao', label: 'Cartão', hint: 'Débito ou crédito', icon: 'card-outline' },
  { value: 'fiado', label: 'Fiado', hint: 'Vai pagar depois', icon: 'time-outline' },
];

export const STOCK_REASONS_IN = [
  { value: 'produzi', label: 'Produzi' },
  { value: 'comprei', label: 'Comprei' },
  { value: 'ganhei', label: 'Ganhei' },
  { value: 'ajuste', label: 'Ajuste' },
];

export const STOCK_REASONS_OUT = [
  { value: 'usei', label: 'Usei na produção' },
  { value: 'doei', label: 'Doei' },
  { value: 'perdi', label: 'Perdi ou estragou' },
  { value: 'ajuste', label: 'Ajuste' },
];

export const REASON_LABELS = {
  produzi: 'Produzi',
  comprei: 'Comprei',
  ganhei: 'Ganhei',
  ajuste: 'Ajuste',
  usei: 'Usei na produção',
  doei: 'Doei',
  perdi: 'Perdi ou estragou',
  vendi: 'Vendi',
  venda_cancelada: 'Venda cancelada',
  inicial: 'Estoque inicial',
};

export const EXPENSE_TYPES = ['Matéria-prima', 'Embalagem', 'Transporte', 'Ferramentas', 'Água e luz', 'Outros'];
export const INCOME_TYPES = ['Venda', 'Feira', 'Serviço', 'Outras'];

export const PRODUCER_KINDS = [
  'Agricultora familiar', 'Assentada', 'Pescadora', 'Extrativista',
  'Ribeirinha', 'Quilombola', 'Indígena', 'Outra',
];

export const PRODUCES = [
  'Roça e lavoura', 'Horta e frutas', 'Criação de animais', 'Pesca',
  'Extrativismo', 'Artesanato', 'Alimentos feitos em casa', 'Outros',
];

export const STATES = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
];

export const ONBOARDING = [
  { icon: 'sprout-outline', title: 'Tudo da sua produção em um só lugar', text: 'Anote o que você produz, o que vende e o que gasta, de um jeito fácil.' },
  { icon: 'cart-outline', title: 'Registre suas vendas em poucos toques', text: 'Escolha o cliente, o produto e pronto. O app guarda tudo para você.' },
  { icon: 'cash-outline', title: 'Saiba quanto você ganhou', text: 'Veja seu lucro, seu estoque e o que está acabando, sem complicação.' },
];

export const TIPS = [
  'Anote tudo que entra e tudo que sai, até os gastos pequenos. No fim do mês você vê para onde o dinheiro foi.',
  'Calcule o custo de cada produto: some a matéria-prima, a embalagem e o transporte. Assim você sabe se o preço dá lucro.',
  'Separe o dinheiro do negócio do dinheiro de casa. Fica mais fácil ver quanto você realmente ganhou.',
  'Anote as vendas fiadas e combine uma data para receber. O app lembra você quando a conta vencer.',
  'Confira seu estoque toda semana. Assim você não perde venda por falta de produto.',
];

export const HELP_GUIDES = [
  {
    id: 'venda',
    title: 'Como registrar uma venda',
    steps: [
      ['Toque em Nova venda', 'Na tela Início, toque no botão roxo.'],
      ['Escolha o cliente', 'Ou marque venda sem cadastro.'],
      ['Escolha o produto', 'Diga quantos você vendeu.'],
      ['Diga como pagou', 'Dinheiro, Pix, cartão ou fiado.'],
      ['Confira e confirme', 'Pronto! O estoque se ajusta sozinho.'],
    ],
  },
  {
    id: 'produto',
    title: 'Como cadastrar um produto',
    steps: [
      ['Abra Produtos', 'No menu de baixo, toque em Produtos.'],
      ['Toque no +', 'O botão fica no alto da tela, à direita.'],
      ['Preencha os dados', 'Nome, tipo e como você vende (unidade, kg, dúzia...).'],
      ['Coloque o preço e o custo', 'O app mostra seu lucro em cada unidade.'],
      ['Diga quanto tem em estoque', 'Toque em Salvar produto.'],
    ],
  },
  {
    id: 'producao',
    title: 'Como registrar o que produzi',
    steps: [
      ['Abra Registrar produção', 'Na tela Início ou no menu Mais, em Produção.'],
      ['Diga o que fez', 'Escolha o produto, a quantidade e o dia.'],
      ['Marque o que usou', 'O estoque da matéria-prima diminui sozinho.'],
      ['Confira', 'Veja o custo e toque em Confirmar produção.'],
    ],
  },
  {
    id: 'lucro',
    title: 'Como ver meu lucro',
    steps: [
      ['Veja na tela Início', 'O cartão Lucro do mês mostra quanto sobrou.'],
      ['Abra Relatórios', 'No menu de baixo, toque em Relatórios.'],
      ['Escolha o período', 'Hoje, semana, mês ou datas que você escolher.'],
      ['Entenda a conta', 'Lucro é o que você vendeu menos o que gastou.'],
    ],
  },
];

export const FAQ = [
  { q: 'Posso usar sem e-mail?', a: 'Sim. Você pode entrar só com o número do seu telefone.' },
  { q: 'O que é fiado?', a: 'É quando o cliente leva o produto e paga depois. O app anota quanto ele deve e quando vai pagar, em A receber.' },
  { q: 'Como corrijo uma venda?', a: 'Abra a venda em Vendas e toque em Cancelar venda. Os produtos voltam para o estoque. Depois é só registrar a venda de novo, do jeito certo.' },
  { q: 'Perdi minha senha. E agora?', a: 'Na tela de entrada, toque em Esqueceu a senha? Enviaremos um código para o seu telefone ou e-mail para você criar uma nova senha.' },
  { q: 'Como imprimo o comprovante?', a: 'Abra a venda, toque em Ver comprovante e depois em Imprimir. Você também pode enviar pelo WhatsApp ou salvar em PDF.' },
  { q: 'O app funciona sem internet?', a: 'Sim! Você anota tudo normalmente. Quando o celular voltar a ter internet, os dados são enviados sozinhos e ficam guardados com segurança.' },
];

export const TERMS = [
  ['Seus dados são seus', 'Guardamos seu nome, telefone e as informações da sua produção só para o app funcionar.'],
  ['Quem pode ver', 'Somente você vê suas vendas, clientes e valores. Não vendemos seus dados.'],
  ['Como usamos', 'Usamos os dados para montar seus relatórios e comprovantes.'],
  ['Seus direitos', 'Você pode corrigir ou apagar seus dados quando quiser, em Configurações.'],
];
