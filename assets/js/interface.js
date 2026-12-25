/* =========================================================================
   HAlexandre · Calculadora estilo 12C — interface e recursos de ajuda
   (destaque f/g, "O que faz?", modo guiado, dicas em português,
    painel com nomes traduzidos, copiar o visor)
   ========================================================================= */
(function () {
    'use strict';
    const Calc = window.Calc12C;
    const $ = id => document.getElementById(id);

    // [tecla, texto, legenda f (dourada), legenda g (azul), classe]
    const ESQ = [
        ['n', 'n', 'AMORT', '12×'], ['i', 'i', 'INT', '12÷'], ['PV', 'PV', 'NPV', 'CF₀'], ['PMT', 'PMT', 'RND', 'CFⱼ'], ['FV', 'FV', 'IRR', 'Nⱼ'],
        ['yx', 'yˣ', 'PRICE', '√x'], ['inv', '1/x', 'YTM', 'eˣ'], ['pctT', '%T', 'SL', 'LN'], ['deltaPct', 'Δ%', 'SOYD', 'FRAC'], ['pct', '%', 'DB', 'INTG'],
        ['RS', 'R/S', 'P/R', 'PSE'], ['SST', 'SST', 'Σ', 'BST'], ['Rdown', 'R↓', 'PRGM', 'GTO'], ['xy', 'x≷y', 'FIN', 'x≤y'], ['CLx', 'CLx', 'REG', 'x=0'],
        ['ON', 'ON', '', ''], ['f', 'f', '', '', 'tecla-f'], ['g', 'g', '', '', 'tecla-g'], ['STO', 'STO', '', ''], ['RCL', 'RCL', '', '']
    ];
    const DIR = [
        ['CHS', 'CHS', '', 'DATE'], ['7', '7', '', 'BEG', 'tecla-num'], ['8', '8', '', 'END', 'tecla-num'], ['9', '9', '', 'MEM', 'tecla-num'], ['/', '÷', '', ''],
        ['EEX', 'EEX', '', 'ΔDYS'], ['4', '4', '', 'D.MY', 'tecla-num'], ['5', '5', '', 'M.DY', 'tecla-num'], ['6', '6', '', 'x̄w', 'tecla-num'], ['*', '×', '', 'x²'],
        ['ENTER', 'ENTER', 'PREFIX', 'LSTx', 'tecla-enter'], ['1', '1', '', 'x̂,r', 'tecla-num'], ['2', '2', '', 'ŷ,r', 'tecla-num'], ['3', '3', '', 'n!', 'tecla-num'], ['-', '−', '', '←'],
        ['0', '0', '', 'x̄', 'tecla-num'], ['.', '·', '', 's', 'tecla-num'], ['SIGMA', 'Σ+', '', 'Σ−'], ['+', '+', '', '']
    ];
    const ROTULO = {};
    ESQ.concat(DIR).forEach(([k, t, lf, lg]) => { ROTULO[k] = { t, lf, lg }; });

    /* ---------------- O que cada tecla faz ---------------- */
    const NUM_G = { '7': 'BEG: a 1ª parcela é paga no ato (com entrada). Acende BEGIN no visor.',
        '8': 'END: a 1ª parcela é paga no fim do 1º mês (sem entrada). É o normal.',
        '9': 'MEM: mostra quanta memória de programa está em uso.',
        '4': 'D.MY: datas no formato brasileiro, dia.mêsano (ex.: 25.122026).',
        '5': 'M.DY: datas no formato americano, mês.diaano.',
        '6': 'x̄w: média ponderada dos dados do Σ+.',
        '1': 'x̂,r: estima x pela reta da regressão (estatística).',
        '2': 'ŷ,r: estima y pela reta da regressão (estatística).',
        '3': 'n!: fatorial do número.',
        '0': 'x̄: média dos dados lançados com Σ+.',
        '.': 's: desvio padrão dos dados lançados com Σ+.' };
    const AJUDA = {
        n: ['Prazo: quantos períodos. Está sempre na unidade da taxa: taxa ao mês = meses, taxa ao ano = anos.', 'AMORT: mostra quanto de juros e de amortização há em X parcelas.', '12×: converte anos em meses e guarda no prazo (n).'],
        i: ['Taxa de juros por período, em % (ex.: 2 = 2% ao mês).', 'INT: juros simples (dias em n, taxa anual em i, valor em PV).', '12÷: converte taxa anual em mensal e guarda em i.'],
        PV: ['Valor presente, o valor de hoje: empréstimo, preço à vista ou aplicação.', 'NPV: valor presente líquido (VPL) de um fluxo de caixa.', 'CF₀: valor inicial (investimento) do fluxo de caixa.'],
        PMT: ['Parcela: valor pago ou recebido a cada período.', 'RND: arredonda o número nas casas decimais que aparecem.', 'CFⱼ: próximo valor do fluxo de caixa.'],
        FV: ['Valor futuro: quanto o dinheiro vale no fim do prazo.', 'IRR: taxa interna de retorno (TIR) do fluxo de caixa.', 'Nⱼ: quantas vezes o último valor do fluxo se repete.'],
        yx: ['Potência: o número de cima (Y) elevado ao do visor (X). Ex.: 2 ENTER 10 yˣ = 1024.', 'PRICE: preço de um título (bond).', '√x: raiz quadrada.'],
        inv: ['1/x: divide 1 pelo número do visor.', 'YTM: rendimento até o vencimento de um título.', 'eˣ: exponencial.'],
        pctT: ['%T: quanto um valor representa do total. Ex.: 200 ENTER 50 %T = 25%.', 'SL: depreciação linear.', 'LN: logaritmo natural.'],
        deltaPct: ['Δ%: quanto subiu ou caiu, em %. Ex.: 50 ENTER 75 Δ% = 50%.', 'SOYD: depreciação pela soma dos dígitos.', 'FRAC: só a parte decimal do número.'],
        pct: ['%: calcula a porcentagem. Ex.: 200 ENTER 10 % = 20.', 'DB: depreciação por saldo decrescente.', 'INTG: só a parte inteira do número.'],
        RS: ['R/S: roda ou para um programa.', 'P/R: entra e sai do modo de programação.', 'PSE: pausa de 1 segundo dentro de um programa.'],
        SST: ['SST: executa o programa uma linha por vez.', 'Σ: apaga os dados de estatística e a pilha.', 'BST: volta uma linha do programa.'],
        Rdown: ['R↓: gira a pilha para ver os números guardados acima (Y, Z, T).', 'PRGM: apaga o programa.', 'GTO: vai para uma linha do programa (2 dígitos).'],
        xy: ['x≷y: troca de lugar os dois últimos números.', 'FIN: zera só os valores financeiros (n, i, PV, PMT, FV).', 'x≤y: teste usado em programas.'],
        CLx: ['CLx: apaga o número do visor.', 'REG: apaga tudo (pilha, memórias e financeiro). Não apaga o programa.', 'x=0: teste usado em programas.'],
        ON: ['ON: desliga e liga. Nada se perde.', '', ''],
        f: ['f: ativa as funções escritas em dourado, acima das teclas. Aperte f e depois a tecla.', '', ''],
        g: ['g: ativa as funções escritas em azul, nas teclas. Aperte g e depois a tecla.', '', ''],
        STO: ['STO: guarda o número do visor na memória. Ex.: STO 1 guarda na memória 1.', '', ''],
        RCL: ['RCL: traz de volta um número da memória. Ex.: RCL 1. Também mostra n, i, PV, PMT e FV.', '', ''],
        CHS: ['CHS: troca o sinal (+ ou −). Negativo = dinheiro que sai do seu bolso.', '', 'DATE: data + dias. Diz que dia será.'],
        EEX: ['EEX: para números muito grandes ou pequenos (ex.: 1,5 EEX 6 = 1.500.000).', '', 'ΔDYS: quantos dias há entre duas datas.'],
        ENTER: ['ENTER: separa um número do outro. Digite, ENTER, digite o segundo e escolha a conta.', 'PREFIX: mostra todos os dígitos do número.', 'LSTx: traz de volta o último número usado numa conta.'],
        '/': ['÷: divide o número de cima pelo do visor.', '', ''],
        '*': ['×: multiplica os dois últimos números.', '', 'x²: número ao quadrado.'],
        '-': ['−: subtrai o número do visor do número de cima.', '', '←: apaga o último dígito digitado.'],
        '+': ['+: soma os dois últimos números.', '', ''],
        SIGMA: ['Σ+: lança um dado na estatística (para média e desvio).', '', 'Σ−: retira um dado lançado errado.']
    };
    function ajudaDe(k) {
        if (AJUDA[k]) return AJUDA[k];
        if (/^[0-9.]$/.test(k)) return [k === '.' ? 'Vírgula decimal.' : 'Número ' + k + '.', '', NUM_G[k] || ''];
        return ['', '', ''];
    }

    /* ---------------- Montagem do teclado ---------------- */
    const botoes = {};
    function montar(alvo, lista) {
        const el = $(alvo);
        lista.forEach(([k, txt, lf, lg, cls]) => {
            const cel = document.createElement('div');
            cel.className = 'celula-tecla' + (k === 'ENTER' ? ' celula-enter' : '');
            const f = document.createElement('span');
            f.className = 'legenda-f'; f.textContent = lf;
            const b = document.createElement('button');
            b.type = 'button';
            let c = 'tecla-hp' + (cls ? ' ' + cls : '');
            if (k !== 'f' && k !== 'g') { if (!lf) c += ' sem-f'; if (!lg) c += ' sem-g'; }
            b.className = c;
            b.dataset.key = k;
            b.setAttribute('aria-label', txt + (lf ? ', f ' + lf : '') + (lg ? ', g ' + lg : ''));
            const p = document.createElement('span');
            p.className = 'tecla-principal'; p.textContent = txt;
            b.appendChild(p);
            if (k !== 'f' && k !== 'g') {
                const g = document.createElement('span');
                g.className = 'legenda-g'; g.textContent = lg || '\u00a0';
                b.appendChild(g);
            }
            b.addEventListener('click', () => pressionar(k));
            cel.appendChild(f); cel.appendChild(b); el.appendChild(cel);
            botoes[k] = b;
        });
    }
    montar('bloco-esq', ESQ);
    montar('bloco-dir', DIR);

    /* ---------------- Preferências da interface ---------------- */
    const UI_CHAVE = 'halexandre-12c-ui';
    let pref = { modo: 'fita' };
    try { pref = Object.assign(pref, JSON.parse(localStorage.getItem(UI_CHAVE) || '{}')); } catch (e) { /* ignora */ }
    // Faixa embaixo do visor: 'fita' (teclas apertadas), 'dicas' (explicações) ou 'off'
    if (!['fita', 'dicas', 'off'].includes(pref.modo)) pref.modo = 'fita';
    document.body.classList.toggle('letra-grande', !!pref.letraGrande);
    document.body.classList.toggle('alto-contraste', !!pref.altoContraste);
    delete pref.dicas;
    function salvarPref() { try { localStorage.setItem(UI_CHAVE, JSON.stringify(pref)); } catch (e) { /* ignora */ } }

    /* ---------------- Dicas em português ---------------- */
    const NOMES = { n: 'Prazo', i: 'Juros %', PV: 'Valor hoje', PMT: 'Parcela', FV: 'Valor futuro' };
    const ERROS = {
        0: 'Conta impossível (ex.: dividir por zero, raiz de número negativo).',
        1: 'O número ficou grande demais para a memória.',
        2: 'Faltam dados na estatística (lance mais valores com Σ+).',
        3: 'A TIR não foi encontrada. Confira se o fluxo tem valores negativos e positivos.',
        4: 'Linha de programa inexistente ou memória de programa cheia.',
        5: 'Faltou ou sobrou algo no cálculo financeiro. Confira se um valor está negativo (CHS) e o outro positivo, e se limpou com f CLx antes.',
        6: 'Fluxo de caixa: muitos valores (máximo 20) ou repetição (Nⱼ) inválida.',
        7: 'Fluxo de caixa sem troca de sinal.',
        8: 'Data inválida. No formato brasileiro (g 4), digite dia.mêsano, ex.: 25.122026.',
        9: 'Falha interna. Aperte qualquer tecla.'
    };
    const fmt = v => Calc.formatar(v);

    function descrever() {
        const s = Calc.estado;
        const pend = Calc.pendente;
        if (pend.length) {
            const h = pend[0];
            if (h === 'f') return 'f ativado: escolha uma função dourada (texto acima das teclas).';
            if (h === 'g' && pend[1] === 'Rdown') return 'GTO: digite 2 números com a linha do programa.';
            if (h === 'g') return 'g ativado: escolha uma função azul (texto nas teclas).';
            if (h === 'STO') return 'Guardar: escolha a memória (0 a 9) ou n, i, PV, PMT, FV.';
            if (h === 'RCL') return 'Recuperar: escolha a memória (0 a 9) ou n, i, PV, PMT, FV.';
        }
        const u = Calc.ultimo;
        if (!u) return '';
        const ins = u.ins, k = ins[0], x = fmt(s.p[0]);
        const chave = ins.join(' ');
        if (/^[0-9.]$/.test(k) || k === 'EEX') return '';
        if (['n', 'i', 'PV', 'PMT', 'FV'].includes(k)) {
            return u.acao === 'calculou'
                ? `✔ Calculou ${NOMES[k]} (${k}): ${x}`
                : `Guardou ${x} em ${NOMES[k]} (${k}).`;
        }
        const M = {
            'ENTER': 'Número separado. Digite o próximo e escolha a conta.',
            '+': `Somou: ${x}`, '-': `Subtraiu: ${x}`, '*': `Multiplicou: ${x}`, '/': `Dividiu: ${x}`,
            'pct': `Porcentagem: ${x}. Aperte + para acrescentar ou − para descontar.`,
            'pctT': `Representa ${x}% do total.`, 'deltaPct': `Variação: ${x}%`,
            'yx': `Potência: ${x}`, 'inv': `1/x: ${x}`,
            'CHS': `Sinal trocado: ${x}`, 'CLx': 'Visor apagado.',
            'xy': `Trocou X e Y. No visor: ${x}`, 'Rdown': `Pilha girada. No visor: ${x}`,
            'SIGMA': `Dado lançado. Total de dados: ${x}`, 'ON': '',
            'f CLx': 'Tudo apagado: pilha, memórias e financeiro.',
            'f xy': 'Financeiro zerado (n, i, PV, PMT, FV).',
            'f SST': 'Estatística e pilha zeradas.',
            'f n': `Juros pagos nessas parcelas: ${x}. Aperte x≷y para ver a amortização.`,
            'f i': `Juros simples (ano de 360 dias): ${x}. Aperte + para somar ao valor.`,
            'f PV': `VPL (valor presente líquido): ${x}`,
            'f FV': `TIR (taxa interna de retorno): ${x}%`,
            'f PMT': `Arredondado: ${x}`, 'f .': 'Mostrando em notação científica.',
            'f yx': `Preço do título: ${x}. Aperte x≷y para ver os juros acumulados.`,
            'f inv': `Rendimento do título: ${x}%`,
            'f pctT': `Depreciação do ano: ${x}`, 'f deltaPct': `Depreciação do ano: ${x}`, 'f pct': `Depreciação do ano: ${x}`,
            'f RS': Calc.prgm ? 'Modo programação: as teclas viram linhas do programa. f R/S para sair.' : 'Saiu do modo programação.',
            'g 7': 'BEGIN: 1ª parcela paga no ato (com entrada).',
            'g 8': 'END: 1ª parcela paga no fim do 1º mês (sem entrada).',
            'g 4': 'Datas no formato brasileiro: dia.mêsano (ex.: 25.122026).',
            'g 5': 'Datas no formato americano: mês.diaano.',
            'g n': `Prazo em meses guardado: ${x}`, 'g i': `Taxa mensal guardada: ${x}%`,
            'g PV': `Valor inicial do fluxo (CF₀): ${x}`, 'g PMT': `Fluxo nº ${fmt(s.fin.n).replace(/,0+$/, '')} guardado: ${x}`,
            'g FV': `Esse fluxo se repete ${x} vezes.`,
            'g CHS': 'Data calculada. O último número é o dia da semana (1 = segunda … 7 = domingo).',
            'g EEX': `${x} dias corridos. Aperte x≷y para ver na base 30/360.`,
            'g yx': `Raiz quadrada: ${x}`, 'g *': `Ao quadrado: ${x}`, 'g -': '', 'g ENTER': `Último número usado: ${x}`,
            'g 0': `Média: ${x}`, 'g .': `Desvio padrão: ${x}`, 'g 3': `Fatorial: ${x}`
        };
        if (M[chave] !== undefined) return M[chave];
        if (k === 'f' && /^[0-9]$/.test(ins[1])) return `Mostrando ${ins[1]} casas decimais.`;
        if (k === 'STO') return `Guardado na memória: ${x}`;
        if (k === 'RCL') return `Recuperado: ${x}`;
        return '';
    }

    /* ---------------- Modo guiado ---------------- */
    const UNID = { mes: { taxa: 'juros ao mês', prazo: 'quantos meses', plural: 'meses', exI: 1, exN: 12, porTaxa: 'ao mês' },
                   ano: { taxa: 'juros ao ano', prazo: 'quantos anos', plural: 'anos', exI: 12, exN: 5, porTaxa: 'ao ano' } };
    const ESCOLHER_UNID = { escolha: true, t: 'A taxa do enunciado é <b>ao mês</b> ou <b>ao ano</b>? O prazo (n) vai sair na mesma unidade.',
        opcoes: [{ u: 'mes', rot: '📅 Taxa ao mês' }, { u: 'ano', rot: '🗓️ Taxa ao ano' }] };
    const ZERAR = { t: 'Primeiro, zere a conta anterior: aperte <b>f</b> e depois <b>CLx</b>.', seq: ['f', 'CLx'] };
    const DMY = { t: 'Para usar datas no formato brasileiro, aperte <b>g</b> e depois <b>4</b>.', seq: ['g', '4'] };
    const GUIAS = {
        parcela: { titulo: '💳 Valor da parcela', passos: [ZERAR,
            { t: 'Digite o <b>valor financiado</b> (ex.: 10000) e aperte <b>PV</b>.', seq: ['PV'] },
            { t: 'Digite os <b>juros ao mês</b> (ex.: 2) e aperte <b>i</b>.', seq: ['i'] },
            { t: 'Digite o <b>número de parcelas</b> (ex.: 12) e aperte <b>n</b>.', seq: ['n'] },
            { t: 'Se tiver entrada (1ª parcela no ato), aperte <b>g</b> e <b>7</b>. Se não, siga. Aperte <b>PMT</b> para calcular.', seq: ['PMT'] }],
            fim: v => `Pronto! A parcela é <b>${v}</b>. O sinal de menos quer dizer dinheiro que sai do seu bolso.` },
        rendimento: { titulo: '💰 Juros compostos: quanto vou ter', passos: [ZERAR, ESCOLHER_UNID,
            { t: 'Digite o <b>valor aplicado</b> (ex.: 1000), aperte <b>CHS</b> (fica negativo) e depois <b>PV</b>.', seq: ['CHS', 'PV'] },
            { t: u => `Digite os <b>${UNID[u].taxa}</b> (ex.: ${UNID[u].exI}) e aperte <b>i</b>.`, seq: ['i'] },
            { t: u => `Digite <b>${UNID[u].prazo}</b> (ex.: ${UNID[u].exN}) e aperte <b>n</b>.`, seq: ['n'] },
            { t: 'Aperte <b>FV</b> para ver quanto você terá no final.', seq: ['FV'] }],
            fim: v => `Pronto! No final você terá <b>${v}</b>.` },
        juros: { titulo: '🔍 Juros embutidos no parcelado', passos: [ZERAR,
            { t: 'Digite o <b>preço à vista</b> (ex.: 1000) e aperte <b>PV</b>.', seq: ['PV'] },
            { t: 'Digite o <b>valor da parcela</b> (ex.: 100), aperte <b>CHS</b> e depois <b>PMT</b>.', seq: ['CHS', 'PMT'] },
            { t: 'Digite o <b>número de parcelas</b> (ex.: 12) e aperte <b>n</b>.', seq: ['n'] },
            { t: 'Aperte <b>i</b> para descobrir a taxa de juros.', seq: ['i'] }],
            fim: v => `Pronto! Os juros embutidos são de <b>${v}% ao mês</b>.` },
        aplicar: { titulo: '🎯 Juros compostos: quanto aplicar hoje', passos: [ZERAR, ESCOLHER_UNID,
            { t: 'Digite <b>quanto quer ter no futuro</b> (ex.: 10000) e aperte <b>FV</b>.', seq: ['FV'] },
            { t: u => `Digite os <b>${UNID[u].taxa}</b> (ex.: ${UNID[u].exI}) e aperte <b>i</b>.`, seq: ['i'] },
            { t: u => `Digite <b>${UNID[u].prazo}</b> (ex.: ${UNID[u].exN}) e aperte <b>n</b>.`, seq: ['n'] },
            { t: 'Aperte <b>PV</b> para ver quanto precisa aplicar hoje.', seq: ['PV'] }],
            fim: v => `Pronto! Você precisa aplicar <b>${v.replace('-', '')}</b> hoje (aparece negativo porque é dinheiro que sai do bolso).` },
        taxa: { titulo: '📊 Juros compostos: qual foi a taxa', passos: [ZERAR,
            { escolha: true, t: 'O prazo da aplicação está em <b>meses</b> ou em <b>anos</b>? A taxa vai sair na mesma unidade.',
              opcoes: [{ u: 'mes', rot: '📅 Prazo em meses' }, { u: 'ano', rot: '🗓️ Prazo em anos' }] },
            { t: 'Digite o <b>valor aplicado</b> (ex.: 1000), aperte <b>CHS</b> e depois <b>PV</b>.', seq: ['CHS', 'PV'] },
            { t: 'Digite o <b>valor resgatado</b> no final (ex.: 1200) e aperte <b>FV</b>.', seq: ['FV'] },
            { t: u => `Digite <b>${UNID[u].prazo}</b> ficou aplicado (ex.: ${UNID[u].exN}) e aperte <b>n</b>.`, seq: ['n'] },
            { t: 'Aperte <b>i</b> para descobrir a taxa.', seq: ['i'] }],
            fim: (v, u) => `Pronto! A aplicação rendeu <b>${v}% ${UNID[u].porTaxa}</b>, com juros compostos.` },
        tempo: { titulo: '⏳ Juros compostos: em quanto tempo', passos: [ZERAR, ESCOLHER_UNID,
            { t: 'Digite o <b>valor aplicado</b> (ex.: 1000), aperte <b>CHS</b> e depois <b>PV</b>.', seq: ['CHS', 'PV'] },
            { t: 'Digite <b>quanto quer alcançar</b> (ex.: 2000) e aperte <b>FV</b>.', seq: ['FV'] },
            { t: u => `Digite os <b>${UNID[u].taxa}</b> (ex.: ${UNID[u].exI}) e aperte <b>i</b>.`, seq: ['i'] },
            { t: u => `Aperte <b>n</b> para descobrir ${UNID[u].prazo}.`, seq: ['n'] }],
            fim: (v, u) => `Pronto! Vai levar <b>${v.replace(/,0+$/, '')} ${UNID[u].plural}</b>. A 12C arredonda para cima: no último período você já passa do valor.` },
        mensal: { titulo: '🐷 Guardando todo mês: quanto vou ter', passos: [ZERAR,
            { t: 'Digite <b>quanto vai guardar por mês</b> (ex.: 500), aperte <b>CHS</b> e depois <b>PMT</b>.', seq: ['CHS', 'PMT'] },
            { t: 'Digite os <b>juros ao mês</b> (ex.: 1) e aperte <b>i</b>.', seq: ['i'] },
            { t: 'Digite <b>quantos meses</b> (ex.: 24) e aperte <b>n</b>.', seq: ['n'] },
            { t: 'Aperte <b>FV</b> para ver quanto vai juntar.', seq: ['FV'] }],
            fim: v => `Pronto! No final você terá <b>${v}</b>.` },
        equivalente: { titulo: '🔄 Taxa ao ano → taxa ao mês', passos: [ZERAR,
            { t: 'Digite <b>100</b>, aperte <b>CHS</b> e depois <b>PV</b>. (Usamos 100 como base.)', seq: ['CHS', 'PV'] },
            { t: 'Some 100 com a taxa anual (12% ao ano → <b>112</b>), digite e aperte <b>FV</b>.', seq: ['FV'] },
            { t: 'Digite <b>12</b> (meses do ano) e aperte <b>n</b>.', seq: ['n'] },
            { t: 'Aperte <b>i</b> para ver a taxa mensal equivalente.', seq: ['i'] }],
            fim: v => `Pronto! A taxa equivalente é <b>${v}% ao mês</b>. Para ver mais casas, aperte f e 4.` },
        simples: { titulo: '📏 Juros simples', passos: [ZERAR,
            { t: 'Digite o <b>valor</b> (ex.: 1000), aperte <b>CHS</b> e depois <b>PV</b>.', seq: ['CHS', 'PV'] },
            { t: 'Digite a <b>taxa ao ano</b> (ex.: 12) e aperte <b>i</b>.', seq: ['i'] },
            { t: 'Digite o <b>número de dias</b> (ex.: 90) e aperte <b>n</b>.', seq: ['n'] },
            { t: 'Aperte <b>f</b> e depois <b>i</b> (INT) para calcular os juros.', seq: ['f', 'i'] },
            { t: 'Aperte <b>+</b> para somar os juros ao valor.', seq: ['+'] }],
            fim: v => `Pronto! Valor com juros: <b>${v}</b>.` },
        saldo: { titulo: '🏦 Financiamento: quanto ainda devo', passos: [ZERAR,
            { t: 'Digite o <b>valor financiado</b> (ex.: 10000) e aperte <b>PV</b>.', seq: ['PV'] },
            { t: 'Digite os <b>juros ao mês</b> (ex.: 2) e aperte <b>i</b>.', seq: ['i'] },
            { t: 'Digite o <b>total de parcelas</b> (ex.: 12) e aperte <b>n</b>.', seq: ['n'] },
            { t: 'Aperte <b>PMT</b> para calcular a parcela.', seq: ['PMT'] },
            { t: 'Agora digite <b>0</b> e aperte <b>n</b> (começa a contar do início).', seq: ['n'] },
            { t: 'Digite <b>quantas parcelas já pagou</b> (ex.: 3), aperte <b>f</b> e depois <b>n</b> (AMORT). Aparecem os juros pagos.', seq: ['f', 'n'] },
            { t: 'Aperte <b>RCL</b> e depois <b>PV</b> para ver o saldo devedor.', seq: ['RCL', 'PV'] }],
            fim: v => `Pronto! Você ainda deve <b>${v}</b>.` },
        depreciacao: { titulo: '🏭 Depreciação linear', passos: [ZERAR,
            { t: 'Digite o <b>custo do bem</b> (ex.: 10000) e aperte <b>PV</b>.', seq: ['PV'] },
            { t: 'Digite o <b>valor residual</b> (ex.: 500) e aperte <b>FV</b>.', seq: ['FV'] },
            { t: 'Digite a <b>vida útil em anos</b> (ex.: 5) e aperte <b>n</b>.', seq: ['n'] },
            { t: 'Digite o <b>ano</b> que quer ver (ex.: 1), aperte <b>f</b> e depois <b>%T</b> (SL).', seq: ['f', 'pctT'] },
            { t: 'Aperte <b>x≷y</b> para ver quanto ainda falta depreciar.', seq: ['xy'] }],
            fim: v => `Pronto! Ainda faltam <b>${v}</b> para depreciar. Aperte x≷y de novo para ver a depreciação do ano. Para soma dos dígitos use f Δ% (SOYD); para saldo decrescente, informe o fator em i e use f % (DB).` },
        desconto: { titulo: '🏷️ Desconto ou acréscimo (%)', passos: [
            { t: 'Digite o <b>preço</b> (ex.: 200) e aperte <b>ENTER</b>.', seq: ['ENTER'] },
            { t: 'Digite a <b>porcentagem</b> (ex.: 10) e aperte <b>%</b>.', seq: ['pct'] },
            { t: 'Aperte <b>−</b> para dar desconto ou <b>+</b> para acrescentar.', seq: [['-', '+']] }],
            fim: v => `Pronto! O valor final é <b>${v}</b>.` },
        dias: { titulo: '📅 Dias entre duas datas', passos: [DMY,
            { t: 'Digite a <b>primeira data</b> com ponto depois do dia (01/01/2026 → 01.012026) e aperte <b>ENTER</b>.', seq: ['ENTER'] },
            { t: 'Digite a <b>segunda data</b> (ex.: 31.122026), aperte <b>g</b> e depois <b>EEX</b>.', seq: ['g', 'EEX'] }],
            fim: v => `Pronto! São <b>${v.replace(/,0+$/, '')} dias</b> entre as datas.` },
        data: { titulo: '🗓️ Que dia será daqui a X dias', passos: [DMY,
            { t: 'Digite a <b>data inicial</b> (20/12/2026 → 20.122026) e aperte <b>ENTER</b>.', seq: ['ENTER'] },
            { t: 'Digite <b>quantos dias</b> (ex.: 90), aperte <b>g</b> e depois <b>CHS</b>.', seq: ['g', 'CHS'] }],
            fim: v => { const m = v.match(/^(\d+),(\d+)\.(\d+)\s+(\d)/); const dias = ['', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado', 'domingo'];
                return m ? `Pronto! Será <b>${m[1].padStart(2, '0')}/${m[2]}/${m[3]}, ${dias[+m[4]]}-feira</b>.`.replace('sábado-feira', 'sábado').replace('domingo-feira', 'domingo') : `Pronto! Resultado: <b>${v}</b>.`; } }
    };
    let guia = null; // {id, passo, idx, fim:false}

    function alvosGuia() {
        if (!guia || guia.fim) return [];
        const p = GUIAS[guia.id].passos[guia.passo];
        if (p.escolha) return [];
        const alvo = p.seq[guia.idx];
        return Array.isArray(alvo) ? alvo : [alvo];
    }
    function iniciarGuia(id) {
        sairAjuda();
        guia = { id, passo: 0, idx: 0, fim: false, unid: 'mes' };
        $('painel-guiado').classList.remove('visivel');
        $('guia-rapido').classList.remove('visivel');
        document.querySelector('.hp-container').scrollIntoView({ behavior: 'smooth', block: 'start' });
        render();
    }
    function sairGuia() { guia = null; render(); }
    function escolherUnid(u) {
        if (!guia || guia.fim) return;
        const g = GUIAS[guia.id];
        if (!g.passos[guia.passo].escolha) return;
        guia.unid = u; guia.passo++; guia.idx = 0;
        if (guia.passo >= g.passos.length) guia.fim = true;
        render();
    }
    function iniciarGuiaObj(obj) { GUIAS._extra = obj; iniciarGuia('_extra'); }
    function observarGuia(k) {
        if (!guia || guia.fim) return;
        const g = GUIAS[guia.id];
        const p = g.passos[guia.passo];
        if (p.escolha) return; // espera o toque num dos botões
        const alvo = p.seq[guia.idx];
        const bate = Array.isArray(alvo) ? alvo.includes(k) : alvo === k;
        if (bate && !Calc.erro) {
            guia.idx++;
            if (guia.idx >= p.seq.length) {
                guia.passo++; guia.idx = 0;
                if (guia.passo >= g.passos.length) guia.fim = true;
            }
        } else if (guia.idx > 0 && !/^[0-9.]$/.test(k)) {
            const primeiro = p.seq[0];
            guia.idx = (Array.isArray(primeiro) ? primeiro.includes(k) : primeiro === k) ? 1 : 0;
        }
    }

    /* ---------------- Modo "O que faz?" ---------------- */
    let ajuda = false, ajudaTexto = '', ajudaPref = null;
    function alternarAjuda() {
        ajuda = !ajuda; ajudaTexto = ''; ajudaPref = null;
        if (ajuda) guia = null;
        render();
    }
    function sairAjuda() { ajuda = false; ajudaTexto = ''; ajudaPref = null; }
    function explicar(k) {
        const r = ROTULO[k], a = ajudaDe(k);
        // f e g dentro do modo ajuda: mostram só a função daquela cor na próxima tecla
        if (k === 'f' || k === 'g') {
            if (ajudaPref === k) { ajudaPref = null; ajudaTexto = ''; return; }
            ajudaPref = k;
            ajudaTexto = k === 'f'
                ? '<span class="cf">f</span> apertado. Agora toque numa tecla para ver a <b class="cf">função dourada</b> dela.'
                : '<span class="cg">g</span> apertado. Agora toque numa tecla para ver a <b class="cg">função azul</b> dela.';
            return;
        }
        if (ajudaPref) {
            const cor = ajudaPref, leg = cor === 'f' ? r.lf : r.lg, txt = cor === 'f' ? a[1] : a[2];
            ajudaPref = null;
            ajudaTexto = leg && txt
                ? `<span class="${cor === 'f' ? 'cf' : 'cg'}">${cor} ${leg}</span> — ${txt.replace(/^[^:]+:\s*/, '')}`
                : `A tecla <b>${r.t}</b> não tem função ${cor === 'f' ? 'dourada' : 'azul'}.`;
            return;
        }
        const principal = a[0].startsWith(r.t + ':') ? a[0].slice(r.t.length + 1).trim() : a[0];
        let h = `<b>${r.t}</b> — ${principal}`;
        if (r.lf && a[1]) h += `<br><span class="cf">f ${r.lf}</span> — ${a[1].replace(/^[^:]+:\s*/, '')}`;
        if (r.lg && a[2]) h += `<br><span class="cg">g ${r.lg}</span> — ${a[2].replace(/^[^:]+:\s*/, '')}`;
        ajudaTexto = h;
    }

    /* ---------------- Fita de teclas ---------------- */
    // Mostra as teclas apertadas: números agrupados, funções com o nome certo e o resultado no fim.
    let fita = [], numAberto = false;
    const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;');
    function nomeInstrucao(ins) {
        const a = ins[0], b = ins[1];
        const rot = k => (ROTULO[k] ? ROTULO[k].t : k);
        if (a === 'f') {
            if (/^[0-9]$/.test(b)) return { t: 'f ' + b, tipo: 'f' };
            return { t: 'f ' + ((ROTULO[b] && ROTULO[b].lf) || rot(b)), tipo: 'f' };
        }
        if (a === 'g') {
            if (b === 'Rdown') return { t: 'GTO ' + ins.slice(2).filter(x => x !== '.').join(''), tipo: 'g' };
            return { t: 'g ' + ((ROTULO[b] && ROTULO[b].lg) || rot(b)), tipo: 'g' };
        }
        if (a === 'STO' || a === 'RCL') {
            if (a === 'RCL' && b === 'g') return { t: 'RCL ' + (ins[2] === 'PMT' ? 'CFⱼ' : 'Nⱼ'), tipo: 'mem' };
            if (b === 'EEX') return { t: 'STO EEX (C)', tipo: 'mem' };
            return { t: a + ' ' + ins.slice(1).map(x => (x === '.' ? ',' : rot(x))).join(' ').replace(', ', ','), tipo: 'mem' };
        }
        return { t: rot(a), tipo: 'op' };
    }
    function registrarFita(digitando) {
        if (Calc.prgm || !Calc.estado.ligada) return;
        const u = Calc.ultimo;
        if (!u) return; // prefixo (f, g, STO, RCL) ainda pendente
        const ins = u.ins, a = ins[0], s = Calc.estado;
        const ehEntrada = /^[0-9.]$/.test(a) || a === 'EEX' || (digitando && (a === 'CHS' || (a === 'g' && ins[1] === '-')));
        const ult = fita[fita.length - 1];
        if (ehEntrada) {
            if (s.ent) {
                const txt = Calc.visor.trim();
                if (numAberto && ult && ult.tipo === 'num') ult.t = txt; else fita.push({ t: txt, tipo: 'num' });
                numAberto = true;
            } else { // número apagado por inteiro com ←
                if (numAberto && ult && ult.tipo === 'num') fita.pop();
                numAberto = false;
            }
        } else {
            numAberto = false;
            if (ins.join(' ') === 'f CLx') { fita = []; return; } // f REG recomeça a fita
            fita.push(nomeInstrucao(ins));
        }
        if (fita.length > 16) fita = fita.slice(-16);
    }
    /* ---------------- Sugestão do próximo passo ---------------- */
    const FIN = ['n', 'i', 'PV', 'PMT', 'FV'];
    const NOME_FIN = { n: 'n (prazo)', i: 'i (taxa)', PV: 'PV (valor hoje)', PMT: 'PMT (parcela)', FV: 'FV (valor futuro)' };
    const OPS_FIN = ['n', 'i', 'PV', 'PMT', 'FV', 'g 12×', 'g 12÷', 'g BEG', 'g END', 'f FIN'];
    let sugeridas = [];
    function sugestao() {
        const s = Calc.estado, pend = Calc.pendente, u = Calc.ultimo;
        if (pend.length) {
            const h = pend[0];
            if (h === 'f') return { t: '👉 escolha a função dourada (acima da tecla)' };
            if (h === 'g' && pend[1] === 'Rdown') return { t: '👉 digite os 2 números da linha' };
            if (h === 'g') return { t: '👉 escolha a função azul (na tecla)' };
            return { t: h === 'STO' ? '👉 escolha a memória: 0 a 9' : '👉 escolha: 0 a 9, ou n, i, PV, PMT, FV' };
        }
        const naoNum = fita.filter(c => c.tipo !== 'num');
        const ultimoOp = naoNum.length ? naoNum[naoNum.length - 1].t : '';
        const digitando = !!s.ent;
        const ultChip = fita[fita.length - 1];

        // ---- contas financeiras ----
        if (OPS_FIN.includes(ultimoOp)) {
            const begin = s.begin ? ' (BEGIN)' : '';
            if (digitando) return { t: '👉 é o quê? aperte n, i, PV, PMT ou FV', k: FIN };
            if (u && u.acao === 'calculou') return { t: '✔ calculado! Conta nova: f e CLx (REG)' + begin, k: ['f'] };
            const cheios = FIN.filter(k => s.fin[k] !== 0), faltam = FIN.filter(k => s.fin[k] === 0);
            const dinheiro = ['PV', 'PMT', 'FV'].filter(k => s.fin[k] !== 0);
            const mesmoSinal = dinheiro.length >= 2 && dinheiro.every(k => Math.sign(s.fin[k]) === Math.sign(s.fin[dinheiro[0]]));
            if (mesmoSinal && (s.fin.i === 0 || s.fin.n === 0)) {
                return { t: '⚠️ mesmo sinal em ' + dinheiro.join(', ') + ': use CHS', k: ['CHS'], alerta: true };
            }
            if (cheios.length >= 3) return { t: '👉 falta descobrir: aperte ' + faltam.join(' ou ') + begin, k: faltam };
            if (cheios.length === 0) return { t: '👉 digite os valores e aperte n, i, PV, PMT, FV' + begin, k: FIN };
            return { t: '👉 já tem ' + cheios.join(', ') + '. Falta mais ' + (3 - cheios.length) + ': ' + faltam.join(', ') + begin, k: faltam };
        }

        // ---- contas comuns ----
        if (!fita.length) return { t: digitando ? '👉 aperte ENTER e digite o próximo número' : '👉 digite um número', k: digitando ? ['ENTER'] : [] };
        if (digitando) {
            if (fita.length >= 2) return { t: '👉 escolha a conta: + − × ÷ ou %', k: ['+', '-', '*', '/', 'pct'] };
            return { t: '👉 aperte ENTER e digite o próximo número', k: ['ENTER'] };
        }
        if (ultChip && ultChip.t === 'ENTER') return { t: '👉 digite o segundo número' };
        if (ultChip && ultChip.t === '%') return { t: '👉 + acrescenta · − desconta', k: ['+', '-'] };
        if (ultChip && ultChip.t === 'CLx') return { t: '👉 digite o número certo' };
        if (ultChip && (ultChip.t === 'g D.MY' || ultChip.t === 'g M.DY')) return { t: '👉 digite dia.mêsano (ex.: 25.122026) e ENTER' };
        if (ultChip && ultChip.t.startsWith('STO')) return { t: '✔ guardado. Para usar: RCL e o número' };
        return { t: '👉 digite outro número e a conta, ou CLx' };
    }

    function htmlFita() {
        const pend = Calc.pendente;
        const partes = fita.map(c => `<span class="k fita-${c.tipo}">${esc(c.t)}</span>`);
        if (pend.length) {
            const cor = pend[0] === 'f' ? 'f' : pend[0] === 'g' ? 'g' : 'mem';
            partes.push(`<span class="k fita-pend fita-${cor}">${esc(pend.map(x => (ROTULO[x] ? ROTULO[x].t : x)).join(' '))} …</span>`);
        }
        const ultimo = fita[fita.length - 1];
        if (!pend.length && !Calc.estado.ent && ultimo && ultimo.tipo !== 'num') partes.push(`<span class="res">${esc(Calc.visor.trim())}</span>`);
        const linha1 = partes.length ? `<span class="fita" id="fita-linha">${partes.join('')}</span>`
            : '<span class="fita nota">As teclas que você apertar aparecem aqui. Toque no visor para copiar.</span>';
        const sg = sugestao();
        sugeridas = sg.k || [];
        return linha1 + `<span class="sugestao${sg.alerta ? ' alerta' : ''}" title="${esc(sg.t)}">${esc(sg.t)}</span>`;
    }

    /* ---------------- Leitor de tela (VoiceOver/TalkBack) ---------------- */
    const anuncio = document.createElement('div');
    anuncio.className = 'so-leitor'; anuncio.setAttribute('aria-live', 'polite'); anuncio.setAttribute('role', 'status');
    document.body.appendChild(anuncio);
    function anunciar() {
        const u = Calc.ultimo;
        if (Calc.erro) { anuncio.textContent = Calc.erro; return; }
        if (!u || Calc.estado.ent || /^[0-9.]$/.test(u.ins[0])) return; // não fala cada dígito
        anuncio.textContent = 'Visor: ' + Calc.visor.trim();
    }

    /* ---------------- Ação de tecla ---------------- */
    let dicaTemp = '';
    function pressionar(k) {
        if (ajuda) { explicar(k); render(); return; }
        dicaTemp = '';
        const digitando = !!Calc.estado.ent, antes = Calc.ultimo;
        Calc.tecla(k);
        if (k === 'ON') { fita = []; numAberto = false; }
        else if (Calc.ultimo !== antes) registrarFita(digitando); // ignora teclas que só limparam um erro
        anunciar();
        observarGuia(k);
        render();
    }

    /* ---------------- Renderização ---------------- */
    const visor = $('visor-numero');
    const regs = { t: $('reg-t'), z: $('reg-z'), y: $('reg-y'), l: $('reg-l') };
    const fins = ['n', 'i', 'PV', 'PMT', 'FV'].map(k => [k, $('fin-' + k)]);
    const dica = $('dica'), dicaTxt = $('dica-texto'), dicaBtn = $('dica-fechar');
    let alvosAtuais = [];

    function render() {
        const s = Calc.estado;
        visor.textContent = Calc.visor;
        visor.classList.toggle('piscando', Calc.rodando && Calc.visor === 'running');
        const pf = s.ligada ? Calc.prefixo : null;
        $('ind-f').classList.toggle('ativo', pf === 'f');
        $('ind-g').classList.toggle('ativo', pf === 'g');
        $('ind-beg').classList.toggle('ativo', s.ligada && s.begin);
        $('ind-c').classList.toggle('ativo', s.ligada && s.c);
        $('ind-dmy').classList.toggle('ativo', s.ligada && s.dmy);
        $('ind-prgm').classList.toggle('ativo', s.ligada && Calc.prgm);

        // Destaque das funções douradas/azuis
        const pfVisual = ajuda ? ajudaPref : pf;
        document.body.classList.toggle('modo-f', pfVisual === 'f');
        document.body.classList.toggle('modo-g', pfVisual === 'g' && (ajuda || Calc.pendente.length === 1));
        document.body.classList.toggle('modo-ajuda', ajuda);

        // Botões do topo sempre refletem o estado real
        $('btn-ajuda').classList.toggle('ativo', ajuda);
        $('btn-guiado').classList.toggle('ativo', !!guia || $('painel-guiado').classList.contains('visivel'));
        $('btn-guia').classList.toggle('ativo', $('guia-rapido').classList.contains('visivel'));
        $('btn-pilha').classList.toggle('ativo', $('painel-pilha').classList.contains('visivel'));
        $('btn-treino').classList.toggle('ativo', $('painel-treino').classList.contains('visivel'));

        // Painel da pilha
        regs.t.textContent = fmt(s.p[3]); regs.z.textContent = fmt(s.p[2]);
        regs.y.textContent = fmt(s.p[1]); regs.l.textContent = fmt(s.lastX);
        let temFin = false;
        fins.forEach(([k, el]) => { el.textContent = fmt(s.fin[k]); if (s.fin[k] !== 0) temFin = true; });
        $('btn-pilha').classList.toggle('tem-valor', temFin);

        // Teclas que piscam no modo guiado
        alvosAtuais.forEach(k => botoes[k] && botoes[k].classList.remove('alvo'));
        alvosAtuais = alvosGuia();
        alvosAtuais.forEach(k => botoes[k] && botoes[k].classList.add('alvo'));

        // Faixa de dica
        let html = '', tipo = '';
        if (ajuda) {
            tipo = 'ajuda';
            html = (ajudaTexto ? ajudaTexto + '<br>' : '') + '<span class="aviso-ajuda">💡 Modo ajuda: as teclas só explicam, não calculam. Toque em <b>Sair</b> para voltar a calcular.</span>';
        } else if (guia) {
            tipo = 'guia';
            const g = GUIAS[guia.id];
            if (Calc.erro) html = `⚠️ ${Calc.erro}: ${ERROS[+Calc.erro.split(' ')[1]] || ''} Aperte qualquer tecla e tente de novo.`;
            else if (guia.fim) html = '✅ ' + g.fim(Calc.visor, guia.unid);
            else {
                const p = g.passos[guia.passo];
                const txt = typeof p.t === 'function' ? p.t(guia.unid) : p.t;
                html = `<span class="passo">${g.titulo} · passo ${guia.passo + 1} de ${g.passos.length}</span>${txt}`;
                if (p.escolha) html += '<span class="opcoes-guia">' + p.opcoes.map(o => `<button type="button" class="opcao-guia" data-unid="${o.u}">${o.rot}</button>`).join('') + '</span>';
            }
        } else if (Calc.erro) {
            tipo = 'erro';
            html = `⚠️ <b>${Calc.erro}</b>: ${ERROS[+Calc.erro.split(' ')[1]] || ''}`;
        } else if (dicaTemp) {
            html = dicaTemp;
        } else if (pref.modo === 'dicas') {
            html = descrever().replace(/&/g, '&amp;').replace(/</g, '&lt;');
            if (!html && !Calc.estado.ent) html = '<span class="nota">Digite um número. Toque no visor para copiá-lo.</span>';
        } else if (pref.modo === 'fita' && !Calc.prgm) {
            html = htmlFita();
            tipo = 'modo-fita';
        }
        if (!s.ligada) html = ''; // calculadora desligada: sem mensagens antigas na faixa
        const resumoTreino = (s.ligada && !ajuda && !guia && window.HATreino) ? window.HATreino.resumo() : '';
        if (resumoTreino) html = `<span class="treino-resumo">📝 Questão: ${resumoTreino}</span>` + (html ? '<br>' + html : '');
        dica.className = 'dica' + (tipo ? ' ' + tipo : '');
        dica.hidden = !html;
        dicaTxt.innerHTML = html || '';
        document.querySelectorAll('.tecla-hp.sugerida').forEach(b => b.classList.remove('sugerida'));
        if (tipo === 'modo-fita') sugeridas.forEach(k => botoes[k] && botoes[k].classList.add('sugerida'));
        const linhaFita = $('fita-linha');
        if (linhaFita) linhaFita.scrollLeft = linhaFita.scrollWidth; // mostra sempre as teclas mais recentes
        dicaBtn.hidden = !(ajuda || guia);
    }
    Calc.aoMudar(render);
    Calc.carregar();

    $('ano').textContent = new Date().getFullYear();
    $('versao').textContent = Calc.VERSAO;

    /* ---------------- Botões do topo ---------------- */
    function painel(btnId, painelId) {
        const b = $(btnId), p = $(painelId);
        b.addEventListener('click', () => { p.classList.toggle('visivel'); render(); });
    }
    painel('btn-pilha', 'painel-pilha');
    painel('btn-guia', 'guia-rapido');
    painel('btn-guiado', 'painel-guiado');
    painel('btn-treino', 'painel-treino');
    $('btn-ajuda').addEventListener('click', () => { alternarAjuda(); });
    const btnDicas = $('btn-dicas');
    const ROTULO_MODO = { fita: '🧾 Faixa: fita de teclas', dicas: '💬 Faixa: dicas', off: '🚫 Faixa: desligada' };
    function atualizarBtnDicas() { btnDicas.classList.toggle('ativo', pref.modo !== 'off'); btnDicas.textContent = ROTULO_MODO[pref.modo]; btnDicas.title = 'Toque para alternar: fita de teclas, dicas ou desligada'; }
    btnDicas.addEventListener('click', () => {
        pref.modo = pref.modo === 'fita' ? 'dicas' : pref.modo === 'dicas' ? 'off' : 'fita';
        salvarPref(); atualizarBtnDicas(); render();
    });
    atualizarBtnDicas();
    function alternarPref(btnId, chave, classe) {
        const b = $(btnId); if (!b) return;
        const sync = () => { b.classList.toggle('ativo', !!pref[chave]); b.setAttribute('aria-pressed', String(!!pref[chave])); document.body.classList.toggle(classe, !!pref[chave]); };
        b.addEventListener('click', () => { pref[chave] = !pref[chave]; salvarPref(); sync(); render(); });
        sync();
    }
    alternarPref('btn-letra', 'letraGrande', 'letra-grande');
    alternarPref('btn-contraste', 'altoContraste', 'alto-contraste');
    dicaBtn.addEventListener('click', () => { sairAjuda(); sairGuia(); });
    dicaTxt.addEventListener('click', e => { const b = e.target.closest('[data-unid]'); if (b) escolherUnid(b.dataset.unid); });
    document.querySelectorAll('[data-guia]').forEach(b => b.addEventListener('click', () => iniciarGuia(b.dataset.guia)));
    $('btn-zerar-fin').addEventListener('click', () => {
        if (Calc.prefixo !== 'f') Calc.tecla('f');
        Calc.tecla('xy'); // f FIN
        dicaTemp = 'Financeiro zerado (n, i, PV, PMT, FV).';
        render();
    });

    // Copiar o número tocando no visor
    visor.addEventListener('click', () => {
        if (ajuda || Calc.erro || Calc.prgm || !Calc.estado.ligada) return;
        const t = Calc.visor.trim();
        if (!/^-?[\d.,]+$/.test(t)) return;
        const limpo = t.replace(/\./g, '');
        const ok = () => { dicaTemp = `📋 Copiado: ${limpo}`; render(); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(limpo).then(ok).catch(() => {});
    });

    // Girar
    const btnGirar = $('btn-girar');
    function alternarGiro() {
        const girada = document.body.classList.toggle('modo-girado');
        btnGirar.classList.toggle('ativo', girada);
    }
    btnGirar.addEventListener('click', alternarGiro);
    $('btn-sair-giro').addEventListener('click', alternarGiro);
    window.addEventListener('resize', () => {
        if (window.innerWidth > window.innerHeight && document.body.classList.contains('modo-girado')) {
            document.body.classList.remove('modo-girado');
            btnGirar.classList.remove('ativo');
        }
    });

    // Teclado físico do computador
    const MAPA = {
        'Enter': 'ENTER', '+': '+', '-': '-', '*': '*', '/': '/', '%': 'pct', 'Escape': 'CLx',
        '.': '.', ',': '.', 'f': 'f', 'F': 'f', 'g': 'g', 'G': 'g', 'n': 'n', 'i': 'i',
        'c': 'CHS', 'C': 'CHS', 'e': 'EEX', 'E': 'EEX', 'x': 'xy', 'r': 'Rdown', 's': 'STO', 'l': 'RCL'
    };
    document.addEventListener('keydown', (e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        if (e.key === 'Backspace') { e.preventDefault(); if (!Calc.prefixo) { pressionar('g'); pressionar('-'); } return; }
        const k = /^[0-9]$/.test(e.key) ? e.key : MAPA[e.key];
        if (!k) return;
        if (e.repeat && (k === 'f' || k === 'g' || k === 'STO' || k === 'RCL')) return;
        e.preventDefault();
        pressionar(k);
        const b = botoes[k];
        if (b) { b.classList.add('pressionada'); setTimeout(() => b.classList.remove('pressionada'), 90); }
    });

    // Zoom com os dedos liberado (acessibilidade); as teclas usam touch-action para evitar zoom acidental
    window.HAInterface = { iniciarGuiaObj, render };
    render();
})();
