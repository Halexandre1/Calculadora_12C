/* =========================================================================
   HAlexandre · Calculadora estilo 12C — Treino CRC
   Questões de cálculo no estilo do Exame de Suficiência (FGV), com números
   novos a cada vez, resolução na HP e comparação com a calculadora comum.
   ========================================================================= */
(function (global) {
    'use strict';

    /* ---------------- utilidades ---------------- */
    const rnd = (a, b, passo = 1) => a + passo * Math.floor(Math.random() * (Math.floor((b - a) / passo) + 1));
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const r2 = v => Math.round(v * 100) / 100;
    const br = (v, d = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
    const brl = v => (v < 0 ? '-R$ ' : 'R$ ') + br(Math.abs(v));
    const pct = v => br(v) + '%';
    const meses = v => v + ' meses';
    const dig = v => String(v).replace('.', ',');          // como se digita na calculadora
    const mil = v => v.toLocaleString('pt-BR');            // 10.000

    const ZERAR = { t: 'Zere a calculadora: aperte <b>f</b> e depois <b>CLx</b>.', seq: ['f', 'CLx'] };
    const TAXAS = [0.5, 0.8, 1, 1.2, 1.5, 2, 2.5, 3];

    // AMORT como a 12C faz: parcela e juros arredondados a 2 casas
    function saldoPrice(pv, r, n, k) {
        const r2hp = v => Math.sign(v) * Math.round(Math.abs(v) * 100 + 1e-9) / 100; // igual à 12C
        const pmt = r2hp(pv * r / (1 - Math.pow(1 + r, -n)));
        let saldo = pv;
        for (let j = 0; j < k; j++) { const juros = r2hp(saldo * r); saldo = Math.round((saldo - (pmt - juros)) * 1e9) / 1e9; }
        return saldo;
    }
    function npv(taxaPct, fluxos) {
        const r = taxaPct / 100;
        return fluxos.reduce((s, f, t) => s + f / Math.pow(1 + r, t), 0);
    }
    function irr(fluxos) {
        let lo = -0.99, hi = 10;
        for (let k = 0; k < 200; k++) {
            const mid = (lo + hi) / 2;
            if (npv(mid * 100, fluxos) > 0) lo = mid; else hi = mid;
        }
        return (lo + hi) / 2 * 100;
    }

    /* ---------------- geradores de questões ---------------- */
    const GERADORES = {
        montante() {
            const C = rnd(2000, 50000, 500), i = pick(TAXAS), n = rnd(6, 36), r = i / 100;
            return {
                tema: 'compostos', titulo: 'Juros compostos · montante',
                enunciado: `Uma empresa aplicou ${brl(C)} a juros compostos de ${pct(i)} ao mês. Qual será o montante ao final de ${n} meses?`,
                resumo: `aplicou ${brl(C)} · ${pct(i)} a.m. · ${n} meses → montante?`,
                correta: C * Math.pow(1 + r, n), fmt: brl,
                distr: [[C * (1 + r * n), 'É o resultado com juros simples. A questão pede juros compostos.'],
                    [C * Math.pow(1 + r, n - 1), 'Usou um mês a menos no prazo.'],
                    [C * Math.pow(1 + r, n + 1), 'Usou um mês a mais no prazo.']],
                teclas: [['f', 'CLx'], [dig(C), 'CHS', 'PV'], [dig(i), 'i'], [String(n), 'n'], ['FV']],
                comum: `Montante = ${mil(C)} × (1 + ${dig(r)})<sup>${n}</sup>. Precisa de potência: sem a tecla yˣ, são ${n} multiplicações seguidas.`,
                passos: [ZERAR,
                    { t: `Digite <b>${dig(C)}</b>, aperte <b>CHS</b> e depois <b>PV</b> (dinheiro aplicado).`, seq: ['CHS', 'PV'] },
                    { t: `Digite <b>${dig(i)}</b> e aperte <b>i</b>.`, seq: ['i'] },
                    { t: `Digite <b>${n}</b> e aperte <b>n</b>.`, seq: ['n'] },
                    { t: 'Aperte <b>FV</b> para calcular o montante.', seq: ['FV'] }]
            };
        },
        capital() {
            const M = rnd(5000, 80000, 1000), i = pick(TAXAS), n = rnd(6, 36), r = i / 100;
            const d3 = r * n < 0.9 ? [M * (1 - r * n), 'É o desconto comercial simples, não juros compostos.']
                : [M / Math.pow(1 + r, n + 1), 'Usou um mês a mais no prazo.'];
            return {
                tema: 'compostos', titulo: 'Juros compostos · valor presente',
                enunciado: `Quanto uma pessoa deve aplicar hoje, a juros compostos de ${pct(i)} ao mês, para resgatar ${brl(M)} daqui a ${n} meses?`,
                resumo: `quer ${brl(M)} em ${n} meses · ${pct(i)} a.m. → quanto aplicar?`,
                correta: M / Math.pow(1 + r, n), fmt: brl,
                distr: [[M / (1 + r * n), 'É o resultado com juros simples. A questão pede juros compostos.'], d3,
                    [M / Math.pow(1 + r, n - 1), 'Usou um mês a menos no prazo.']],
                teclas: [['f', 'CLx'], [dig(M), 'FV'], [dig(i), 'i'], [String(n), 'n'], ['PV']],
                comum: `Capital = ${mil(M)} ÷ (1 + ${dig(r)})<sup>${n}</sup>. Precisa de potência e divisão.`,
                passos: [ZERAR,
                    { t: `Digite <b>${dig(M)}</b> e aperte <b>FV</b> (valor que quer ter).`, seq: ['FV'] },
                    { t: `Digite <b>${dig(i)}</b> e aperte <b>i</b>.`, seq: ['i'] },
                    { t: `Digite <b>${n}</b> e aperte <b>n</b>.`, seq: ['n'] },
                    { t: 'Aperte <b>PV</b>. O resultado sai negativo (é dinheiro que sai do bolso).', seq: ['PV'] }]
            };
        },
        taxa() {
            const C = rnd(1000, 50000, 500), i = pick([0.8, 1, 1.2, 1.5, 1.8, 2, 2.5]), n = rnd(6, 24);
            const M = r2(C * Math.pow(1 + i / 100, n));
            const certa = (Math.pow(M / C, 1 / n) - 1) * 100;
            return {
                tema: 'compostos', titulo: 'Juros compostos · taxa',
                enunciado: `Um capital de ${brl(C)} foi aplicado a juros compostos e, após ${n} meses, gerou um montante de ${brl(M)}. Qual foi a taxa mensal da aplicação?`,
                resumo: `${brl(C)} virou ${brl(M)} em ${n} meses → taxa ao mês?`,
                correta: certa, fmt: pct,
                distr: [[(M / C - 1) / n * 100, 'É a taxa de juros simples. A questão é de juros compostos.'],
                    [(M / C - 1) * 100, 'É a taxa do período inteiro, não a mensal.'],
                    [certa * 12, 'É a taxa anual proporcional, não a mensal.']],
                teclas: [['f', 'CLx'], [dig(C), 'CHS', 'PV'], [dig(M.toFixed(2)), 'FV'], [String(n), 'n'], ['i']],
                comum: `Taxa = (${mil(M)} ÷ ${mil(C)})<sup>1/${n}</sup> − 1. Precisa de raiz ${n}ª, que a calculadora comum não faz.`,
                passos: [ZERAR,
                    { t: `Digite <b>${dig(C)}</b>, aperte <b>CHS</b> e depois <b>PV</b>.`, seq: ['CHS', 'PV'] },
                    { t: `Digite <b>${dig(M.toFixed(2))}</b> e aperte <b>FV</b>.`, seq: ['FV'] },
                    { t: `Digite <b>${n}</b> e aperte <b>n</b>.`, seq: ['n'] },
                    { t: 'Aperte <b>i</b> para calcular a taxa.', seq: ['i'] }]
            };
        },
        prazo() {
            const C = rnd(1000, 50000, 500), i = pick([1, 1.2, 1.5, 2, 2.5, 3]), N = rnd(6, 48), r = i / 100;
            const M = r2(C * Math.pow(1 + r, N));
            const simples = Math.round((M / C - 1) / r);
            return {
                tema: 'compostos', titulo: 'Juros compostos · prazo',
                enunciado: `Em quantos meses um capital de ${brl(C)}, aplicado a juros compostos de ${pct(i)} ao mês, produz um montante de ${brl(M)}?`,
                resumo: `${brl(C)} a ${pct(i)} a.m. até ${brl(M)} → quantos meses?`,
                correta: N, fmt: meses,
                distr: [[simples, 'É o prazo com juros simples. A questão é de juros compostos.'],
                    [N + 2, 'Prazo maior que o necessário.'], [N - 3, 'Prazo menor que o necessário.']],
                teclas: [['f', 'CLx'], [dig(C), 'CHS', 'PV'], [dig(M.toFixed(2)), 'FV'], [dig(i), 'i'], ['n']],
                comum: `n = log(${mil(M)} ÷ ${mil(C)}) ÷ log(1 + ${dig(r)}). Precisa de logaritmo, que a calculadora comum não tem.`,
                passos: [ZERAR,
                    { t: `Digite <b>${dig(C)}</b>, aperte <b>CHS</b> e depois <b>PV</b>.`, seq: ['CHS', 'PV'] },
                    { t: `Digite <b>${dig(M.toFixed(2))}</b> e aperte <b>FV</b>.`, seq: ['FV'] },
                    { t: `Digite <b>${dig(i)}</b> e aperte <b>i</b>.`, seq: ['i'] },
                    { t: 'Aperte <b>n</b> para calcular o prazo.', seq: ['n'] }]
            };
        },
        price() {
            const PV = rnd(5000, 120000, 1000), i = pick([1, 1.2, 1.5, 1.8, 2, 2.5]), n = pick([6, 10, 12, 18, 24, 36, 48]), r = i / 100;
            const pmt = PV * r / (1 - Math.pow(1 + r, -n));
            return {
                tema: 'financiamento', titulo: 'Sistema Price · parcela',
                enunciado: `Um financiamento de ${brl(PV)} será pago em ${n} prestações mensais, iguais e postecipadas (Tabela Price), com juros de ${pct(i)} ao mês. Qual o valor de cada prestação?`,
                resumo: `${brl(PV)} · ${n}x · ${pct(i)} a.m. · Price → parcela?`,
                correta: pmt, fmt: brl,
                distr: [[pmt / (1 + r), 'É a parcela antecipada (com entrada, modo BEGIN). A questão diz postecipada.'],
                    [PV * (1 + r * n) / n, 'Aplicou juros simples sobre o total e dividiu pelas parcelas.'],
                    [PV / n + PV * r, 'É a 1ª parcela do SAC, não da Tabela Price.']],
                teclas: [['f', 'CLx'], [dig(PV), 'PV'], [dig(i), 'i'], [String(n), 'n'], ['PMT']],
                comum: `PMT = ${mil(PV)} × ${dig(r)} ÷ [1 − (1 + ${dig(r)})<sup>−${n}</sup>]. Potência negativa e várias contas encadeadas.`,
                passos: [ZERAR,
                    { t: `Digite <b>${dig(PV)}</b> e aperte <b>PV</b>.`, seq: ['PV'] },
                    { t: `Digite <b>${dig(i)}</b> e aperte <b>i</b>.`, seq: ['i'] },
                    { t: `Digite <b>${n}</b> e aperte <b>n</b>.`, seq: ['n'] },
                    { t: 'Aperte <b>PMT</b> para calcular a prestação (sai negativa).', seq: ['PMT'] }]
            };
        },
        saldo() {
            const PV = rnd(10000, 150000, 1000), i = pick([1, 1.5, 2, 2.5]), n = pick([12, 18, 24, 36]), r = i / 100;
            const k = rnd(2, n - 3);
            const pmt = r2(PV * r / (1 - Math.pow(1 + r, -n)));
            return {
                tema: 'financiamento', titulo: 'Sistema Price · saldo devedor',
                enunciado: `Uma dívida de ${brl(PV)} é amortizada pela Tabela Price em ${n} prestações mensais, com juros de ${pct(i)} ao mês. Qual o saldo devedor imediatamente após o pagamento da ${k}ª prestação?`,
                resumo: `${brl(PV)} · ${n}x · ${pct(i)} a.m. · saldo após a ${k}ª?`,
                correta: saldoPrice(PV, r, n, k), fmt: brl,
                distr: [[PV * (1 - k / n), 'É o saldo do SAC, que amortiza partes iguais.'],
                    [PV - k * pmt, 'Descontou as parcelas inteiras, esquecendo que parte delas é juros.'],
                    [saldoPrice(PV, r, n, k + 1), 'É o saldo depois de uma parcela a mais.']],
                teclas: [['f', 'CLx'], [dig(PV), 'PV'], [dig(i), 'i'], [String(n), 'n'], ['PMT'], ['0', 'n'], [String(k), 'f', 'n'], ['RCL', 'PV']],
                comum: `Saldo = ${mil(PV)} × (1 + ${dig(r)})<sup>${k}</sup> − PMT × [(1 + ${dig(r)})<sup>${k}</sup> − 1] ÷ ${dig(r)}. Fórmula longa, com muitas chances de erro.`,
                passos: [ZERAR,
                    { t: `Digite <b>${dig(PV)}</b> e aperte <b>PV</b>.`, seq: ['PV'] },
                    { t: `Digite <b>${dig(i)}</b> e aperte <b>i</b>.`, seq: ['i'] },
                    { t: `Digite <b>${n}</b> e aperte <b>n</b>.`, seq: ['n'] },
                    { t: 'Aperte <b>PMT</b> para calcular a prestação.', seq: ['PMT'] },
                    { t: 'Digite <b>0</b> e aperte <b>n</b> (começa a contar do início).', seq: ['n'] },
                    { t: `Digite <b>${k}</b>, aperte <b>f</b> e depois <b>n</b> (AMORT).`, seq: ['f', 'n'] },
                    { t: 'Aperte <b>RCL</b> e depois <b>PV</b> para ver o saldo devedor.', seq: ['RCL', 'PV'] }]
            };
        },
        sac() {
            const n = pick([10, 12, 20, 24, 40, 48, 60]), PV = n * rnd(500, 5000, 50), i = pick([1, 1.5, 2, 2.5, 3]), r = i / 100;
            const k = rnd(2, n), A = PV / n;
            const pmtPrice = PV * r / (1 - Math.pow(1 + r, -n));
            return {
                tema: 'financiamento', titulo: 'SAC · valor da prestação',
                enunciado: `Um empréstimo de ${brl(PV)} será pago pelo Sistema de Amortização Constante (SAC) em ${n} prestações mensais, com juros de ${pct(i)} ao mês. Qual o valor da ${k}ª prestação?`,
                resumo: `SAC · ${brl(PV)} · ${n}x · ${pct(i)} a.m. → ${k}ª prestação?`,
                correta: A + (PV - (k - 1) * A) * r, fmt: brl,
                distr: [[pmtPrice, 'É a prestação da Tabela Price, que é fixa.'],
                    [A + PV * r, 'Calculou os juros sobre o valor total: isso só vale para a 1ª prestação.'],
                    [A + (PV - k * A) * r, 'Usou o saldo depois da prestação, e não o de antes.']],
                teclas: [[dig(PV), 'ENTER', String(n), '÷', 'STO', '1'], [dig(PV), 'ENTER', String(k - 1), 'RCL', '1', '×', '−'], [dig(i), '%'], ['RCL', '1', '+']],
                comum: `Amortização = ${mil(PV)} ÷ ${n} = ${br(A)}. Saldo antes da ${k}ª = ${mil(PV)} − ${k - 1} × ${br(A)}. Juros = saldo × ${pct(i)}. Prestação = amortização + juros. <b>Aqui a HP não tem vantagem:</b> no SAC as contas são simples e a calculadora comum resolve igual.`,
                passos: [
                    { t: `Amortização: digite <b>${dig(PV)}</b> e aperte <b>ENTER</b>.`, seq: ['ENTER'] },
                    { t: `Digite <b>${n}</b> (nº de prestações) e aperte <b>÷</b>.`, seq: ['/'] },
                    { t: 'Guarde a amortização na memória 1: aperte <b>STO</b> e depois <b>1</b>.', seq: ['STO', '1'] },
                    { t: `Saldo antes da ${k}ª: digite <b>${dig(PV)}</b> e aperte <b>ENTER</b>.`, seq: ['ENTER'] },
                    { t: `Digite <b>${k - 1}</b>, aperte <b>RCL</b>, <b>1</b>, <b>×</b> e <b>−</b>.`, seq: ['RCL', '1', '*', '-'] },
                    { t: `Juros: digite <b>${dig(i)}</b> e aperte <b>%</b>.`, seq: ['pct'] },
                    { t: 'Some a amortização: aperte <b>RCL</b>, <b>1</b> e <b>+</b>.', seq: ['RCL', '1', '+'] }]
            };
        },
        vpl() {
            const I = rnd(20, 200) * 1000;
            const F = [0, 0, 0].map(() => Math.round(rnd(30, 50) * I / 100 / 1000) * 1000);
            const i = pick([8, 10, 12, 15]);
            const fl = [-I, ...F];
            return {
                tema: 'investimentos', titulo: 'Análise de investimento · VPL',
                enunciado: `Um projeto exige investimento inicial de ${brl(I)} e gera fluxos de caixa de ${brl(F[0])}, ${brl(F[1])} e ${brl(F[2])} ao final dos anos 1, 2 e 3. Com taxa mínima de atratividade de ${i}% ao ano, qual o Valor Presente Líquido (VPL)?`,
                resumo: `invest. ${brl(I)} · fluxos ${mil(F[0])}, ${mil(F[1])}, ${mil(F[2])} · TMA ${i}% → VPL?`,
                correta: npv(i, fl), fmt: brl,
                distr: [[F[0] + F[1] + F[2] - I, 'Somou os fluxos sem trazer a valor presente.'],
                    [F.reduce((s, f, t) => s + f / (1 + i / 100 * (t + 1)), -I), 'Descontou com juros simples.'],
                    [npv(i + 5, fl), `Usou a taxa errada (${i + 5}%).`]],
                teclas: [['f', 'CLx'], [dig(I), 'CHS', 'g', 'PV'], [dig(F[0]), 'g', 'PMT'], [dig(F[1]), 'g', 'PMT'], [dig(F[2]), 'g', 'PMT'], [String(i), 'i'], ['f', 'PV']],
                comum: `VPL = −${mil(I)} + ${mil(F[0])} ÷ ${dig(1 + i / 100)} + ${mil(F[1])} ÷ ${dig(1 + i / 100)}² + ${mil(F[2])} ÷ ${dig(1 + i / 100)}³. Três potências, três divisões e a soma.`,
                passos: [ZERAR,
                    { t: `Investimento: digite <b>${dig(I)}</b>, aperte <b>CHS</b>, <b>g</b> e <b>PV</b> (CF₀).`, seq: ['CHS', 'g', 'PV'] },
                    { t: `Ano 1: digite <b>${dig(F[0])}</b>, aperte <b>g</b> e <b>PMT</b> (CFⱼ).`, seq: ['g', 'PMT'] },
                    { t: `Ano 2: digite <b>${dig(F[1])}</b>, aperte <b>g</b> e <b>PMT</b>.`, seq: ['g', 'PMT'] },
                    { t: `Ano 3: digite <b>${dig(F[2])}</b>, aperte <b>g</b> e <b>PMT</b>.`, seq: ['g', 'PMT'] },
                    { t: `Digite <b>${i}</b> e aperte <b>i</b> (taxa).`, seq: ['i'] },
                    { t: 'Aperte <b>f</b> e depois <b>PV</b> (NPV) para calcular o VPL.', seq: ['f', 'PV'] }]
            };
        },
        tir() {
            const R = pick([8, 10, 12, 14, 15, 18, 20]), I = rnd(20, 200) * 1000, q = 1 + R / 100;
            const F1 = Math.round(rnd(25, 40) * I / 100 / 1000) * 1000, F2 = Math.round(rnd(25, 40) * I / 100 / 1000) * 1000;
            const F3 = Math.round((I - F1 / q - F2 / (q * q)) * q * q * q);
            const fl = [-I, F1, F2, F3];
            const certa = irr(fl);
            return {
                tema: 'investimentos', titulo: 'Análise de investimento · TIR',
                enunciado: `Um investimento de ${brl(I)} gera entradas de ${brl(F1)}, ${brl(F2)} e ${brl(F3)} ao final dos anos 1, 2 e 3. Qual a Taxa Interna de Retorno (TIR) anual desse investimento?`,
                resumo: `invest. ${brl(I)} · entradas ${mil(F1)}, ${mil(F2)}, ${mil(F3)} → TIR?`,
                correta: certa, fmt: pct,
                distr: [[certa + 3, 'Taxa alta demais: com ela o VPL fica negativo.'], [certa - 3, 'Taxa baixa demais: com ela o VPL fica positivo.'],
                    [((F1 + F2 + F3) / I - 1) / 3 * 100, 'É o retorno médio simples, sem considerar o valor do dinheiro no tempo.']],
                teclas: [['f', 'CLx'], [dig(I), 'CHS', 'g', 'PV'], [dig(F1), 'g', 'PMT'], [dig(F2), 'g', 'PMT'], [dig(F3), 'g', 'PMT'], ['f', 'FV']],
                comum: 'A TIR não tem fórmula direta. Na calculadora comum, só testando taxas uma por uma até o VPL dar zero, o que leva vários minutos. <b>Aqui está a maior vantagem da HP:</b> uma tecla resolve.',
                passos: [ZERAR,
                    { t: `Investimento: digite <b>${dig(I)}</b>, aperte <b>CHS</b>, <b>g</b> e <b>PV</b> (CF₀).`, seq: ['CHS', 'g', 'PV'] },
                    { t: `Ano 1: digite <b>${dig(F1)}</b>, aperte <b>g</b> e <b>PMT</b> (CFⱼ).`, seq: ['g', 'PMT'] },
                    { t: `Ano 2: digite <b>${dig(F2)}</b>, aperte <b>g</b> e <b>PMT</b>.`, seq: ['g', 'PMT'] },
                    { t: `Ano 3: digite <b>${dig(F3)}</b>, aperte <b>g</b> e <b>PMT</b>.`, seq: ['g', 'PMT'] },
                    { t: 'Aperte <b>f</b> e depois <b>FV</b> (IRR) para calcular a TIR.', seq: ['f', 'FV'] }]
            };
        },
        equivalente() {
            if (Math.random() < 0.5) {
                const a = pick([6, 8, 10, 12, 15, 18, 20, 24]);
                const m = (Math.pow(1 + a / 100, 1 / 12) - 1) * 100;
                return {
                    tema: 'taxas', titulo: 'Taxa equivalente · anual para mensal',
                    enunciado: `Qual a taxa mensal equivalente, em juros compostos, a uma taxa de ${a}% ao ano?`,
                    resumo: `${a}% ao ano → taxa mensal equivalente?`,
                    correta: m, fmt: pct,
                    distr: [[a / 12, 'É a taxa proporcional (juros simples): dividir por 12 não vale em juros compostos.'],
                        [(Math.pow(1 + a / 100, 1 / 2) - 1) * 100, 'É a taxa semestral equivalente, não a mensal.'],
                        [(Math.pow(1 + a / 100, 1 / 11) - 1) * 100, 'Usou 11 períodos em vez de 12.']],
                    teclas: [['f', 'CLx'], ['100', 'CHS', 'PV'], [String(100 + a), 'FV'], ['12', 'n'], ['i']],
                    comum: `(1 + ${dig(a / 100)})<sup>1/12</sup> − 1. Raiz 12ª: sem tecla de potência, não dá.`,
                    passos: [ZERAR,
                        { t: 'Digite <b>100</b>, aperte <b>CHS</b> e depois <b>PV</b> (base 100).', seq: ['CHS', 'PV'] },
                        { t: `Digite <b>${100 + a}</b> (100 + ${a}) e aperte <b>FV</b>.`, seq: ['FV'] },
                        { t: 'Digite <b>12</b> e aperte <b>n</b> (meses do ano).', seq: ['n'] },
                        { t: 'Aperte <b>i</b> para ver a taxa mensal.', seq: ['i'] }]
                };
            }
            const m = pick([0.5, 0.8, 1, 1.2, 1.5, 2, 2.5]);
            const a = (Math.pow(1 + m / 100, 12) - 1) * 100;
            return {
                tema: 'taxas', titulo: 'Taxa equivalente · mensal para anual',
                enunciado: `Qual a taxa anual equivalente, em juros compostos, a uma taxa de ${pct(m)} ao mês?`,
                resumo: `${pct(m)} ao mês → taxa anual equivalente?`,
                correta: a, fmt: pct,
                distr: [[m * 12, 'É a taxa proporcional (juros simples): multiplicar por 12 não vale em juros compostos.'],
                    [(Math.pow(1 + m / 100, 6) - 1) * 100, 'É a taxa semestral, não a anual.'],
                    [(Math.pow(1 + m / 100, 11) - 1) * 100, 'Usou 11 meses em vez de 12.']],
                teclas: [['f', 'CLx'], ['100', 'CHS', 'PV'], [dig(m), 'i'], ['12', 'n'], ['FV'], ['100', '−']],
                comum: `(1 + ${dig(m / 100)})<sup>12</sup> − 1. Precisa de potência.`,
                passos: [ZERAR,
                    { t: 'Digite <b>100</b>, aperte <b>CHS</b> e depois <b>PV</b> (base 100).', seq: ['CHS', 'PV'] },
                    { t: `Digite <b>${dig(m)}</b> e aperte <b>i</b>.`, seq: ['i'] },
                    { t: 'Digite <b>12</b> e aperte <b>n</b>.', seq: ['n'] },
                    { t: 'Aperte <b>FV</b>.', seq: ['FV'] },
                    { t: 'Digite <b>100</b> e aperte <b>−</b> (tira a base): sobra a taxa.', seq: ['-'] }]
            };
        }
    };

    const TEMAS = {
        todos: { nome: 'Todos', ger: Object.keys(GERADORES) },
        compostos: { nome: 'Juros compostos', ger: ['montante', 'capital', 'taxa', 'prazo'] },
        taxas: { nome: 'Taxas equivalentes', ger: ['equivalente'] },
        financiamento: { nome: 'Price e SAC', ger: ['price', 'saldo', 'sac'] },
        investimentos: { nome: 'VPL e TIR', ger: ['vpl', 'tir'] }
    };

    function montarQuestao(tipo) {
        const q = GERADORES[tipo]();
        q.tipo = tipo;
        const usados = new Set([q.fmt(q.correta)]);
        const alts = [{ v: q.correta, txt: q.fmt(q.correta), certa: true, motivo: '' }];
        q.distr.forEach(([v, motivo]) => {
            let txt = q.fmt(v), tent = 0;
            while (usados.has(txt) && tent < 5) { v = v * 1.07 + (q.fmt === meses ? 1 : 0); txt = q.fmt(q.fmt === meses ? Math.round(v) : v); tent++; }
            usados.add(txt);
            alts.push({ v, txt, certa: false, motivo });
        });
        for (let k = alts.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [alts[k], alts[j]] = [alts[j], alts[k]]; }
        q.alternativas = alts;
        return q;
    }

    const API = { GERADORES, TEMAS, montarQuestao, saldoPrice, npv, irr };
    global.HATreinoMotor = API;
    if (typeof module !== 'undefined' && module.exports) module.exports = API;

    /* =====================================================================
       Interface do treino
       ===================================================================== */
    if (typeof document === 'undefined') return;
    const $ = id => document.getElementById(id);
    const CHAVE = 'halexandre-12c-treino';
    let placar = { total: { a: 0, t: 0 } };
    try { placar = Object.assign(placar, JSON.parse(localStorage.getItem(CHAVE) || '{}')); } catch (e) { /* ignora */ }
    const salvar = () => { try { localStorage.setItem(CHAVE, JSON.stringify(placar)); } catch (e) { /* ignora */ } };

    let tema = 'todos', questao = null, respondida = false, escolha = null;

    function chip(t) {
        if (t === 'f') return '<span class="k k-f">f</span>';
        if (t === 'g') return '<span class="k k-g">g</span>';
        return `<span class="k">${t}</span>`;
    }
    function textoPlacar() {
        const p = placar.total;
        if (!p.t) return 'Meta: 70% de acerto';
        const perc = Math.round(p.a / p.t * 100);
        return `<span class="${perc >= 70 ? 'ok' : 'baixo'}">Acertos: ${p.a} de ${p.t} (${perc}%)</span> · meta 70%`;
    }
    function nova() {
        const lista = TEMAS[tema].ger;
        let tipo = lista[Math.floor(Math.random() * lista.length)];
        if (questao && lista.length > 1 && tipo === questao.tipo) tipo = lista[(lista.indexOf(tipo) + 1) % lista.length];
        questao = montarQuestao(tipo);
        respondida = false; escolha = null;
        desenhar();
        if (global.HAInterface) global.HAInterface.render();
    }
    function responder(idx) {
        if (respondida) return;
        respondida = true; escolha = idx;
        const certa = questao.alternativas[idx].certa;
        placar.total.a += certa ? 1 : 0; placar.total.t += 1;
        const t = questao.tema;
        placar[t] = placar[t] || { a: 0, t: 0 };
        placar[t].a += certa ? 1 : 0; placar[t].t += 1;
        salvar();
        desenhar();
    }
    function desenhar() {
        $('treino-placar').innerHTML = textoPlacar();
        document.querySelectorAll('#treino-temas button').forEach(b => b.classList.toggle('ativo', b.dataset.tema === tema));
        const card = $('treino-card');
        if (!questao) {
            card.innerHTML = `<p class="treino-intro">Questões de cálculo no estilo da FGV, com números novos a cada vez. Resolva na calculadora, marque a alternativa e veja a resolução, com a comparação entre a HP e a calculadora comum.</p>
                <button type="button" class="btn-treino-principal" id="treino-comecar">Começar o treino</button>`;
            $('treino-comecar').addEventListener('click', nova);
            return;
        }
        const letras = ['A', 'B', 'C', 'D'];
        let h = `<div class="treino-tema">${questao.titulo}</div><p class="treino-enunciado">${questao.enunciado}</p><div class="treino-alts">`;
        questao.alternativas.forEach((a, k) => {
            let cls = '';
            if (respondida) { if (a.certa) cls = 'certa'; else if (k === escolha) cls = 'errada'; else cls = 'apagada'; }
            h += `<button type="button" class="treino-alt ${cls}" data-idx="${k}"><b>${letras[k]})</b> ${a.txt}</button>`;
        });
        h += '</div>';
        if (!respondida) {
            h += `<div class="treino-acoes"><button type="button" class="btn-fazer" id="treino-guiar">💡 Resolver comigo na calculadora</button></div>`;
        } else {
            const esc = questao.alternativas[escolha];
            h += esc.certa
                ? '<p class="treino-res ok">✅ Acertou!</p>'
                : `<p class="treino-res baixo">❌ Não foi dessa vez. ${esc.motivo}</p>`;
            h += '<div class="treino-bloco"><b>Na HP 12C:</b>';
            questao.teclas.forEach(linha => { h += '<p class="passos">' + linha.map(chip).join(' ') + '</p>'; });
            h += `<p class="passos"><span class="res">${questao.fmt(questao.correta).replace(' meses', '')}</span></p></div>`;
            h += `<div class="treino-bloco comum"><b>Na calculadora comum:</b> ${questao.comum}</div>`;
            h += `<div class="treino-acoes"><button type="button" class="btn-fazer" id="treino-guiar">▶ Ver resolução passo a passo</button>
                  <button type="button" class="btn-treino-principal" id="treino-proxima">Próxima questão →</button></div>`;
        }
        card.innerHTML = h;
        card.querySelectorAll('.treino-alt').forEach(b => b.addEventListener('click', () => responder(+b.dataset.idx)));
        const g = $('treino-guiar');
        if (g) g.addEventListener('click', () => {
            global.HAInterface.iniciarGuiaObj({
                titulo: '📝 ' + questao.titulo,
                passos: questao.passos,
                fim: v => `Resultado: <b>${v}</b>. ${respondida ? 'Confira com a resposta do treino, acima.' : 'Volte ao Treino CRC, acima, e marque a alternativa.'}`
            });
        });
        const p = $('treino-proxima');
        if (p) p.addEventListener('click', nova);
    }

    // temas
    const caixaTemas = $('treino-temas');
    Object.entries(TEMAS).forEach(([id, t]) => {
        const b = document.createElement('button');
        b.type = 'button'; b.dataset.tema = id; b.textContent = t.nome;
        b.addEventListener('click', () => { tema = id; nova(); });
        caixaTemas.appendChild(b);
    });
    $('treino-zerar').addEventListener('click', () => { placar = { total: { a: 0, t: 0 } }; salvar(); desenhar(); });

    global.HATreino = {
        resumo() { return ($('painel-treino').classList.contains('visivel') && questao && !respondida) ? questao.resumo : ''; }
    };
    desenhar();
})(typeof window !== 'undefined' ? window : globalThis);
