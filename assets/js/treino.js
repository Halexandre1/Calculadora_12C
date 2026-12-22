/* =========================================================================
   HAlexandre · Calculadora estilo 12C — Praticar (Situações Reais)
   Questões práticas de finanças pessoais, compras, investimentos,
   financiamentos e matemática financeira — com números novos a cada vez,
   resolução passo a passo na 12C e comparação com a calculadora comum.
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

    // Resolve taxa mensal exata (em %) para uma compra parcelada (PV, PMT, n)
    function taxaPMT(pv, pmt, n, begin = false) {
        let lo = 1e-9, hi = 5;
        const s = begin ? 1 : 0;
        for (let k = 0; k < 120; k++) {
            const mid = (lo + hi) / 2;
            const vp = pmt * (1 + mid * s) * (1 - Math.pow(1 + mid, -n)) / mid;
            if (vp > pv) lo = mid; else hi = mid;
        }
        return (lo + hi) / 2 * 100;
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
        /* ---------- DIA A DIA E COMPRAS ---------- */
        desconto() {
            const P = rnd(200, 6000, 50);
            const d = pick([5, 8, 10, 12, 15, 18, 20, 25]);
            const ehDesconto = Math.random() < 0.65;
            if (ehDesconto) {
                const prod = pick(['um notebook', 'uma TV', 'um celular', 'um sofá', 'uma geladeira']);
                const certa = P * (1 - d / 100);
                return {
                    tema: 'diaadia', titulo: 'Dia a dia · desconto à vista',
                    enunciado: `Uma loja vende ${prod} por ${brl(P)} e oferece ${d}% de desconto para pagamento no Pix. Qual será o valor final pago?`,
                    resumo: `${brl(P)} com ${d}% de desconto → valor final?`,
                    correta: certa, fmt: brl,
                    distr: [
                        [P * d / 100, 'Esse é apenas o valor do desconto. Faltou apertar − para subtrair do preço.'],
                        [P * (1 + d / 100), 'Somou o percentual em vez de descontar.'],
                        [P / (1 + d / 100), 'Dividiu por (1 + taxa) em vez de aplicar o desconto direto sobre o preço.']
                    ],
                    teclas: [[dig(P), 'ENTER', dig(d), '%', '−']],
                    comum: `${mil(P)} × (1 − ${dig(d / 100)}). Na 12C, a tecla % calcula o desconto e mantém o preço original na pilha para já subtrair.`,
                    passos: [
                        { t: `Digite <b>${dig(P)}</b> (preço original) e aperte <b>ENTER</b>.`, seq: ['ENTER'] },
                        { t: `Digite <b>${d}</b> e aperte <b>%</b> (mostra o valor do desconto).`, seq: ['pct'] },
                        { t: 'Aperte <b>−</b> para descontar do valor original.', seq: ['-'] }
                    ]
                };
            }
            const item = pick(['um serviço', 'uma passagem', 'um orçamento', 'uma mensalidade']);
            const certa = P * (1 + d / 100);
            return {
                tema: 'diaadia', titulo: 'Dia a dia · acréscimo percentual',
                enunciado: `O valor de ${item} é ${brl(P)}, mas terá um acréscimo de ${d}%. Qual será o novo valor?`,
                resumo: `${brl(P)} + ${d}% de acréscimo → novo valor?`,
                correta: certa, fmt: brl,
                distr: [
                    [P * d / 100, 'Esse é apenas o valor do acréscimo. Faltou apertar + para somar ao valor inicial.'],
                    [P * (1 - d / 100), 'Descontou o percentual em vez de somar.'],
                    [P + d, 'Somou o número direto em reais em vez de calcular a porcentagem.']
                ],
                teclas: [[dig(P), 'ENTER', dig(d), '%', '+']],
                comum: `${mil(P)} × (1 + ${dig(d / 100)}). Na 12C, basta apertar % e depois +.`,
                passos: [
                    { t: `Digite <b>${dig(P)}</b> (valor inicial) e aperte <b>ENTER</b>.`, seq: ['ENTER'] },
                    { t: `Digite <b>${d}</b> e aperte <b>%</b> (mostra o valor do acréscimo).`, seq: ['pct'] },
                    { t: 'Aperte <b>+</b> para somar ao valor inicial.', seq: ['+'] }
                ]
            };
        },
        variacao() {
            const antigo = rnd(500, 5000, 100);
            const p = pick([6, 8, 10, 12, 15, 18, 20, 25, 30]);
            const novo = r2(antigo * (1 + p / 100));
            const certa = ((novo - antigo) / antigo) * 100;
            const contexto = pick([
                `O aluguel de um apartamento passou de ${brl(antigo)} para ${brl(novo)} após o reajuste anual.`,
                `O preço de um produto subiu de ${brl(antigo)} para ${brl(novo)} em seis meses.`,
                `O faturamento de uma loja cresceu de ${brl(antigo)} para ${brl(novo)} de um mês para o outro.`
            ]);
            return {
                tema: 'diaadia', titulo: 'Dia a dia · variação percentual',
                enunciado: `${contexto} Qual foi o percentual de aumento?`,
                resumo: `de ${brl(antigo)} para ${brl(novo)} → subiu quantos %?`,
                correta: certa, fmt: pct,
                distr: [
                    [((novo - antigo) / novo) * 100, 'Calculou o percentual sobre o valor novo em vez do valor inicial.'],
                    [(novo / antigo) * 100, 'Mostrou o valor novo como % do antigo (faltou tirar os 100% da base).'],
                    [certa + 5, 'Percentual acima da variação real.']
                ],
                teclas: [[dig(antigo), 'ENTER', dig(novo), 'Δ%']],
                comum: `(${mil(novo)} − ${mil(antigo)}) ÷ ${mil(antigo)} × 100. Na 12C, a tecla Δ% faz tudo de uma vez.`,
                passos: [
                    { t: `Digite <b>${dig(antigo)}</b> (valor antigo) e aperte <b>ENTER</b>.`, seq: ['ENTER'] },
                    { t: `Digite <b>${dig(novo)}</b> (valor novo) e aperte <b>Δ%</b>.`, seq: ['deltaPct'] }
                ]
            };
        },
        jurosParcelado() {
            const PV = rnd(1000, 12000, 500);
            const n = pick([6, 10, 12, 18, 24]);
            const iBase = pick([1.5, 2, 2.5, 3, 3.5, 4]);
            const pmt = r2(PV * (iBase / 100) / (1 - Math.pow(1 + iBase / 100, -n)));
            const certa = taxaPMT(PV, pmt, n, false);
            const item = pick(['uma geladeira', 'um celular', 'um notebook', 'uma moto usada', 'um conjunto de móveis']);
            return {
                tema: 'diaadia', titulo: 'Compras · juros embutidos no parcelado',
                enunciado: `Na loja, ${item} custa ${brl(PV)} à vista ou pode ser pago em ${n}x fixas de ${brl(pmt)} (1ª parcela em 30 dias). Qual é a taxa de juros mensal embutida no parcelamento?`,
                resumo: `à vista ${brl(PV)} ou ${n}x de ${brl(pmt)} → juros ao mês?`,
                correta: certa, fmt: pct,
                distr: [
                    [((pmt * n / PV) - 1) * 100, 'É o total de juros do período inteiro, não a taxa mensal.'],
                    [((pmt * n / PV) - 1) / n * 100, 'Dividiu o total de juros pelas parcelas (juros simples), mas o parcelado usa juros compostos.'],
                    [taxaPMT(PV, pmt, n, true), 'Calculou no modo BEGIN (com entrada no ato), mas a 1ª parcela vence em 30 dias.']
                ],
                teclas: [['f', 'CLx'], [dig(PV), 'PV'], [dig(pmt.toFixed(2)), 'CHS', 'PMT'], [String(n), 'n'], ['i']],
                comum: 'Não existe fórmula direta para descobrir a taxa de um parcelamento. Na calculadora comum só dá por tentativa e erro; <b>na 12C, basta apertar i.</b>',
                passos: [ZERAR,
                    { t: `Preço à vista: digite <b>${dig(PV)}</b> e aperte <b>PV</b>.`, seq: ['PV'] },
                    { t: `Parcela: digite <b>${dig(pmt.toFixed(2))}</b>, aperte <b>CHS</b> e depois <b>PMT</b>.`, seq: ['CHS', 'PMT'] },
                    { t: `Número de parcelas: digite <b>${n}</b> e aperte <b>n</b>.`, seq: ['n'] },
                    { t: 'Aperte <b>i</b> para descobrir os juros embutidos ao mês.', seq: ['i'] }]
            };
        },
        jurosSimples() {
            const PV = rnd(2000, 30000, 500);
            const i = pick([12, 15, 18, 24, 30, 36]);
            const dias = pick([30, 45, 60, 90, 120, 150]);
            const certa = PV * (i / 100) * dias / 360;
            return {
                tema: 'diaadia', titulo: 'Dia a dia · juros simples por atraso',
                enunciado: `Um boleto de ${brl(PV)} ficou ${dias} dias em atraso com juros simples de ${pct(i)} ao ano (base comercial de 360 dias). Qual será o valor apenas dos juros?`,
                resumo: `${brl(PV)} · ${dias} dias · ${pct(i)} a.a. simples → juros?`,
                correta: certa, fmt: brl,
                distr: [
                    [PV * (i / 100) * dias / 365, 'Usou base de 365 dias (ano civil), mas o contrato usa 360 dias (base comercial).'],
                    [PV + certa, 'Esse é o valor total a pagar (boleto + juros). A pergunta pede apenas os juros.'],
                    [PV * (Math.pow(1 + i / 100, dias / 360) - 1), 'Calculou com juros compostos em vez de juros simples.']
                ],
                teclas: [['f', 'CLx'], [dig(PV), 'CHS', 'PV'], [dig(i), 'i'], [String(dias), 'n'], ['f', 'i']],
                comum: `Juros = ${mil(PV)} × ${dig(i / 100)} × ${dias} ÷ 360. Aqui a calculadora comum também resolve facilmente.`,
                passos: [ZERAR,
                    { t: `Valor do boleto: digite <b>${dig(PV)}</b>, aperte <b>CHS</b> e <b>PV</b>.`, seq: ['CHS', 'PV'] },
                    { t: `Taxa ao ano: digite <b>${dig(i)}</b> e aperte <b>i</b>.`, seq: ['i'] },
                    { t: `Dias de atraso: digite <b>${dias}</b> e aperte <b>n</b>.`, seq: ['n'] },
                    { t: 'Aperte <b>f</b> e depois <b>i</b> (INT) para calcular os juros simples.', seq: ['f', 'i'] }]
            };
        },

        /* ---------- JUROS COMPOSTOS ---------- */
        montante() {
            const C = rnd(2000, 50000, 500), i = pick(TAXAS), n = rnd(6, 36), r = i / 100;
            return {
                tema: 'compostos', titulo: 'Juros compostos · montante',
                enunciado: `Você aplicou ${brl(C)} a juros compostos de ${pct(i)} ao mês. Qual será o valor acumulado ao final de ${n} meses?`,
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
                tema: 'compostos', titulo: 'Juros compostos · quanto aplicar hoje',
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
                tema: 'compostos', titulo: 'Juros compostos · taxa da aplicação',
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
                tema: 'compostos', titulo: 'Juros compostos · prazo para atingir meta',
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

        /* ---------- INVESTIMENTOS E PLANEJAMENTO ---------- */
        aportesMensais() {
            const pmt = rnd(200, 3000, 100);
            const i = pick([0.6, 0.8, 0.9, 1, 1.2, 1.5]);
            const n = pick([12, 18, 24, 36, 48, 60]);
            const r = i / 100;
            const certa = pmt * ((Math.pow(1 + r, n) - 1) / r);
            return {
                tema: 'investimentos', titulo: 'Investimentos · guardando todo mês',
                enunciado: `Você decide investir ${brl(pmt)} ao final de cada mês em uma aplicação que rende ${pct(i)} ao mês (juros compostos). Quanto terá acumulado depois de ${n} meses?`,
                resumo: `guardar ${brl(pmt)}/mês · ${pct(i)} a.m. · ${n} meses → total?`,
                correta: certa, fmt: brl,
                distr: [
                    [pmt * n, 'Apenas multiplicou o depósito pelos meses, sem contar os juros compostos.'],
                    [certa * (1 + r), 'Calculou no modo BEGIN (depósito no início do mês), mas o depósito é ao final do mês.'],
                    [pmt * n * (1 + r * n), 'Aplicou juros sobre o total inteiro como se todo o dinheiro já estivesse investido no 1º dia.']
                ],
                teclas: [['f', 'CLx'], [dig(pmt), 'CHS', 'PMT'], [dig(i), 'i'], [String(n), 'n'], ['FV']],
                comum: `FV = ${mil(pmt)} × [(1 + ${dig(r)})<sup>${n}</sup> − 1] ÷ ${dig(r)}. Fórmula longa com potência.`,
                passos: [ZERAR,
                    { t: `Aporte mensal: digite <b>${dig(pmt)}</b>, aperte <b>CHS</b> e <b>PMT</b>.`, seq: ['CHS', 'PMT'] },
                    { t: `Rendimento ao mês: digite <b>${dig(i)}</b> e aperte <b>i</b>.`, seq: ['i'] },
                    { t: `Prazo: digite <b>${n}</b> e aperte <b>n</b>.`, seq: ['n'] },
                    { t: 'Aperte <b>FV</b> para ver quanto você vai acumular.', seq: ['FV'] }]
            };
        },
        metaAporte() {
            const FV = rnd(10000, 150000, 5000);
            const i = pick([0.8, 1, 1.2, 1.5]);
            const n = pick([12, 18, 24, 36, 48, 60]);
            const r = i / 100;
            const certa = FV * r / (Math.pow(1 + r, n) - 1);
            const objetivo = pick(['fazer uma viagem', 'montar uma reserva de emergência', 'trocar de carro', 'dar entrada num imóvel']);
            return {
                tema: 'investimentos', titulo: 'Planejamento · quanto guardar por mês',
                enunciado: `Você quer juntar ${brl(FV)} em ${n} meses para ${objetivo}, aplicando todo fim de mês a ${pct(i)} ao mês (juros compostos). Quanto precisa guardar por mês?`,
                resumo: `juntar ${brl(FV)} em ${n} meses · ${pct(i)} a.m. → depósito mensal?`,
                correta: certa, fmt: brl,
                distr: [
                    [FV / n, 'Apenas dividiu a meta pelos meses, ignorando o rendimento dos juros.'],
                    [FV * r / (1 - Math.pow(1 + r, -n)), 'Colocou a meta em PV em vez de FV (calculou parcela de empréstimo).'],
                    [certa / (1 + r), 'Calculou no modo BEGIN (depósito no início do mês), e não no fim de cada mês.']
                ],
                teclas: [['f', 'CLx'], [dig(FV), 'FV'], [dig(i), 'i'], [String(n), 'n'], ['PMT']],
                comum: `PMT = ${mil(FV)} × ${dig(r)} ÷ [(1 + ${dig(r)})<sup>${n}</sup> − 1]. Exige potência e várias operações.`,
                passos: [ZERAR,
                    { t: `Meta futura: digite <b>${dig(FV)}</b> e aperte <b>FV</b>.`, seq: ['FV'] },
                    { t: `Rendimento mensal: digite <b>${dig(i)}</b> e aperte <b>i</b>.`, seq: ['i'] },
                    { t: `Prazo em meses: digite <b>${n}</b> e aperte <b>n</b>.`, seq: ['n'] },
                    { t: 'Aperte <b>PMT</b> para ver quanto guardar por mês (sai negativo).', seq: ['PMT'] }]
            };
        },
        patrimonioMisto() {
            const PV = rnd(5000, 50000, 2500);
            const pmt = rnd(300, 2000, 100);
            const i = pick([0.8, 1, 1.2, 1.5]);
            const n = pick([12, 24, 36, 48]);
            const r = i / 100;
            const fvPV = PV * Math.pow(1 + r, n);
            const fvPMT = pmt * ((Math.pow(1 + r, n) - 1) / r);
            const certa = fvPV + fvPMT;
            return {
                tema: 'investimentos', titulo: 'Investimentos · valor inicial + aportes mensais',
                enunciado: `Você já tem ${brl(PV)} aplicados e vai depositar mais ${brl(pmt)} ao final de cada mês durante ${n} meses, com rendimento de ${pct(i)} ao mês. Qual será o saldo total ao final?`,
                resumo: `início ${brl(PV)} + ${brl(pmt)}/mês · ${pct(i)} a.m. · ${n}m → saldo?`,
                correta: certa, fmt: brl,
                distr: [
                    [PV + pmt * n, 'Somou o valor inicial com os depósitos, sem contar os rendimentos.'],
                    [fvPV + pmt * n, 'Aplicou juros apenas no valor inicial e esqueceu os juros dos depósitos mensais.'],
                    [fvPMT, 'Esqueceu de informar o valor inicial em PV.']
                ],
                teclas: [['f', 'CLx'], [dig(PV), 'CHS', 'PV'], [dig(pmt), 'CHS', 'PMT'], [dig(i), 'i'], [String(n), 'n'], ['FV']],
                comum: `Precisa calcular duas fórmulas separadas e somar: ${mil(PV)} × (1 + ${dig(r)})<sup>${n}</sup> + ${mil(pmt)} × [(1 + ${dig(r)})<sup>${n}</sup> − 1] ÷ ${dig(r)}.`,
                passos: [ZERAR,
                    { t: `Valor inicial: digite <b>${dig(PV)}</b>, aperte <b>CHS</b> e <b>PV</b>.`, seq: ['CHS', 'PV'] },
                    { t: `Aporte mensal: digite <b>${dig(pmt)}</b>, aperte <b>CHS</b> e <b>PMT</b> (mesmo sinal de PV).`, seq: ['CHS', 'PMT'] },
                    { t: `Rendimento ao mês: digite <b>${dig(i)}</b> e aperte <b>i</b>.`, seq: ['i'] },
                    { t: `Prazo: digite <b>${n}</b> e aperte <b>n</b>.`, seq: ['n'] },
                    { t: 'Aperte <b>FV</b> para ver o saldo total acumulado.', seq: ['FV'] }]
            };
        },
        vpl() {
            const I = rnd(20, 200) * 1000;
            const F = [0, 0, 0].map(() => Math.round(rnd(30, 50) * I / 100 / 1000) * 1000);
            const i = pick([8, 10, 12, 15]);
            const fl = [-I, ...F];
            return {
                tema: 'investimentos', titulo: 'Análise de projeto · VPL',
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
                tema: 'investimentos', titulo: 'Análise de projeto · TIR',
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

        /* ---------- FINANCIAMENTOS ---------- */
        price() {
            const PV = rnd(5000, 120000, 1000), i = pick([1, 1.2, 1.5, 1.8, 2, 2.5]), n = pick([6, 10, 12, 18, 24, 36, 48]), r = i / 100;
            const pmt = PV * r / (1 - Math.pow(1 + r, -n));
            return {
                tema: 'financiamento', titulo: 'Financiamento · parcela fixa (Price)',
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
        parcelaEntrada() {
            const preco = rnd(30000, 120000, 5000);
            const percEnt = pick([20, 25, 30, 40]);
            const entrada = r2(preco * percEnt / 100);
            const financiado = preco - entrada;
            const i = pick([1.2, 1.5, 1.8, 2, 2.2]);
            const n = pick([24, 36, 48, 60]);
            const r = i / 100;
            const pmt = financiado * r / (1 - Math.pow(1 + r, -n));
            const bem = pick(['um carro', 'uma moto', 'um equipamento profissional']);
            return {
                tema: 'financiamento', titulo: 'Financiamento · compra com entrada',
                enunciado: `Você quer comprar ${bem} de ${brl(preco)}, dando ${brl(entrada)} de entrada e financiando o restante em ${n}x fixas a ${pct(i)} ao mês (1ª parcela em 30 dias). Qual será o valor da parcela?`,
                resumo: `${brl(preco)} − entrada ${brl(entrada)} · ${n}x · ${pct(i)} a.m. → parcela?`,
                correta: pmt, fmt: brl,
                distr: [
                    [preco * r / (1 - Math.pow(1 + r, -n)), 'Financiou o preço cheio e esqueceu de abater a entrada antes de apertar PV.'],
                    [financiado / n, 'Dividiu o saldo pelas parcelas sem aplicar os juros.'],
                    [pmt / (1 + r), 'Usou o modo BEGIN (1ª parcela no ato), mas a 1ª parcela vence em 30 dias.']
                ],
                teclas: [['f', 'CLx'], [dig(preco), 'ENTER', dig(entrada), '−', 'PV'], [dig(i), 'i'], [String(n), 'n'], ['PMT']],
                comum: `Primeiro subtraia a entrada (${mil(preco)} − ${mil(entrada)} = ${mil(financiado)}) e depois aplique a fórmula da Price com potência negativa.`,
                passos: [ZERAR,
                    { t: `Preço total: digite <b>${dig(preco)}</b> e aperte <b>ENTER</b>.`, seq: ['ENTER'] },
                    { t: `Abata a entrada: digite <b>${dig(entrada)}</b> e aperte <b>−</b>.`, seq: ['-'] },
                    { t: 'Aperte <b>PV</b> para guardar o valor financiado.', seq: ['PV'] },
                    { t: `Taxa mensal: digite <b>${dig(i)}</b> e aperte <b>i</b>.`, seq: ['i'] },
                    { t: `Prazo: digite <b>${n}</b> e aperte <b>n</b>.`, seq: ['n'] },
                    { t: 'Aperte <b>PMT</b> para calcular o valor da parcela.', seq: ['PMT'] }]
            };
        },
        saldo() {
            const PV = rnd(10000, 150000, 1000), i = pick([1, 1.5, 2, 2.5]), n = pick([12, 18, 24, 36]), r = i / 100;
            const k = rnd(2, n - 3);
            const pmt = r2(PV * r / (1 - Math.pow(1 + r, -n)));
            return {
                tema: 'financiamento', titulo: 'Financiamento · saldo devedor (Price)',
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
                tema: 'financiamento', titulo: 'Financiamento · prestação no SAC',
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

        /* ---------- TAXAS E INFLAÇÃO ---------- */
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
        },
        /* ---------- DESCONTOS, DEPRECIAÇÃO, PAYBACK E ÍNDICES (edital CRC) ---------- */
        descontoComercial() {
            const N = rnd(2000, 50000, 500), d = pick([1, 1.5, 2, 2.5, 3, 3.5, 4]), m = pick([2, 3, 4, 5, 6]);
            const desc = N * d / 100 * m, certa = N - desc;
            return {
                tema: 'descontos', titulo: 'Descontos · desconto comercial simples (por fora)',
                enunciado: `Uma duplicata de ${brl(N)} foi descontada num banco ${m} meses antes do vencimento, com desconto comercial simples (por fora) de ${pct(d)} ao mês. Qual o valor líquido recebido pela empresa?`,
                resumo: `duplicata ${brl(N)} · ${m} meses antes · ${pct(d)} a.m. por fora → valor líquido?`,
                correta: certa, fmt: brl,
                distr: [[N / (1 + d / 100 * m), 'Esse é o desconto racional (por dentro). A questão pede desconto comercial (por fora).'],
                    [desc, 'Esse é só o valor do desconto, não o valor líquido recebido.'],
                    [N / Math.pow(1 + d / 100, m), 'Usou desconto racional composto. A questão é de desconto comercial simples.']],
                teclas: [[dig(N), 'ENTER', dig(d), 'ENTER', String(m), '×', '%', '−']],
                comum: `Desconto = ${mil(N)} × ${dig(d)}% × ${m}. Valor líquido = valor nominal − desconto. Conta simples: <b>aqui a HP não tem vantagem</b> sobre a calculadora comum.`,
                passos: [
                    { t: `Digite <b>${dig(N)}</b> (valor da duplicata) e aperte <b>ENTER</b>.`, seq: ['ENTER'] },
                    { t: `Digite <b>${dig(d)}</b> (taxa ao mês) e aperte <b>ENTER</b>.`, seq: ['ENTER'] },
                    { t: `Digite <b>${m}</b> (meses) e aperte <b>×</b>: dá a taxa total do período.`, seq: ['*'] },
                    { t: 'Aperte <b>%</b>: aparece o valor do desconto.', seq: ['pct'] },
                    { t: 'Aperte <b>−</b> para tirar o desconto do valor da duplicata.', seq: ['-'] }]
            };
        },
        descontoRacional() {
            const N = rnd(5000, 80000, 1000), i = pick([1, 1.5, 2, 2.5, 3]), m = pick([3, 4, 5, 6, 8, 10, 12]), r = i / 100;
            const certa = N / Math.pow(1 + r, m);
            return {
                tema: 'descontos', titulo: 'Descontos · desconto racional composto (por dentro)',
                enunciado: `Um título de ${brl(N)} será resgatado ${m} meses antes do vencimento, com desconto racional composto à taxa de ${pct(i)} ao mês. Qual o valor atual (líquido) do título?`,
                resumo: `título ${brl(N)} · ${m} meses antes · ${pct(i)} a.m. racional composto → valor atual?`,
                correta: certa, fmt: brl,
                distr: [[N * (1 - r * m), 'Esse é o desconto comercial simples (por fora).'],
                    [N / (1 + r * m), 'Esse é o desconto racional simples. A questão pede composto.'],
                    [N - certa, 'Esse é o valor do desconto, não o valor atual do título.']],
                teclas: [['f', 'CLx'], [dig(N), 'FV'], [dig(i), 'i'], [String(m), 'n'], ['PV']],
                comum: `Valor atual = ${mil(N)} ÷ (1 + ${dig(r)})<sup>${m}</sup>. O desconto racional composto é um valor presente: na 12C são as teclas financeiras.`,
                passos: [ZERAR,
                    { t: `Digite <b>${dig(N)}</b> (valor do título no vencimento) e aperte <b>FV</b>.`, seq: ['FV'] },
                    { t: `Digite <b>${dig(i)}</b> e aperte <b>i</b>.`, seq: ['i'] },
                    { t: `Digite <b>${m}</b> (meses de antecipação) e aperte <b>n</b>.`, seq: ['n'] },
                    { t: 'Aperte <b>PV</b>: é o valor atual do título (sai negativo).', seq: ['PV'] }]
            };
        },
        depreciacao() {
            const custo = rnd(10, 200) * 1000, resid = Math.round(custo * pick([0.05, 0.1, 0.2]) / 100) * 100;
            const vida = pick([4, 5, 8, 10]), ano = rnd(1, vida - 1);
            const quota = (custo - resid) / vida, certa = custo - quota * ano;
            const bem = pick(['uma máquina', 'um veículo', 'um equipamento de informática', 'um conjunto de móveis']);
            return {
                tema: 'contabil', titulo: 'Depreciação · método linear',
                enunciado: `Uma empresa adquiriu ${bem} por ${brl(custo)}, com vida útil estimada de ${vida} anos e valor residual de ${brl(resid)}. Pelo método linear, qual o valor contábil do bem ao final do ${ano}º ano?`,
                resumo: `custo ${brl(custo)} · residual ${brl(resid)} · ${vida} anos · valor contábil no ${ano}º ano?`,
                correta: certa, fmt: brl,
                distr: [[custo - custo / vida * ano, 'Depreciou o custo cheio, esquecendo de tirar o valor residual da base.'],
                    [quota * ano, 'Esse é o total depreciado até o ano, não o valor contábil.'],
                    [custo - quota * (ano + 1), 'Contou um ano a mais de depreciação.']],
                teclas: [['f', 'CLx'], [dig(custo), 'PV'], [dig(resid), 'FV'], [String(vida), 'n'], [String(ano), 'f', '%T'], ['x≷y'], [dig(resid), '+']],
                comum: `Quota anual = (${mil(custo)} − ${mil(resid)}) ÷ ${vida}. Valor contábil = custo − quota × ${ano}. Conta simples: <b>a calculadora comum resolve igual</b>.`,
                passos: [ZERAR,
                    { t: `Digite <b>${dig(custo)}</b> (custo) e aperte <b>PV</b>.`, seq: ['PV'] },
                    { t: `Digite <b>${dig(resid)}</b> (valor residual) e aperte <b>FV</b>.`, seq: ['FV'] },
                    { t: `Digite <b>${vida}</b> (vida útil) e aperte <b>n</b>.`, seq: ['n'] },
                    { t: `Digite <b>${ano}</b> (o ano), aperte <b>f</b> e <b>%T</b> (SL): aparece a quota do ano.`, seq: ['f', 'pctT'] },
                    { t: 'Aperte <b>x≷y</b>: aparece quanto ainda falta depreciar.', seq: ['xy'] },
                    { t: `Some o residual: digite <b>${dig(resid)}</b> e aperte <b>+</b>. É o valor contábil.`, seq: ['+'] }]
            };
        },
        payback() {
            const I = rnd(20, 120) * 1000;
            const F = [0, 0, 0, 0].map(() => Math.round(rnd(20, 40) * I / 100 / 1000) * 1000);
            let acum = 0, ano = -1, fracao = 0;
            for (let k = 0; k < 4; k++) { if (acum + F[k] > I) { ano = k; fracao = (I - acum) / F[k]; break; } acum += F[k]; }
            if (ano < 1 || fracao <= 0.05 || fracao >= 0.95) return GERADORES.payback(); // só questões com fração clara
            const certa = ano + fracao;
            const anos = v => br(v) + ' anos';
            return {
                tema: 'investimentos', titulo: 'Investimentos · payback simples',
                enunciado: `Um projeto exige investimento de ${brl(I)} e gera entradas de caixa de ${brl(F[0])}, ${brl(F[1])}, ${brl(F[2])} e ${brl(F[3])} nos anos 1 a 4. Qual o payback simples, considerando entradas distribuídas uniformemente ao longo de cada ano?`,
                resumo: `invest. ${brl(I)} · entradas ${F.map(mil).join(', ')} → payback simples?`,
                correta: certa, fmt: anos,
                distr: [[ano + 1, 'Arredondou para o ano inteiro em que o investimento se paga, sem calcular a fração.'],
                    [I / (F.reduce((a, b) => a + b, 0) / 4), 'Dividiu o investimento pela média das entradas. Isso só vale quando as entradas são iguais.'],
                    [ano + (1 - fracao), 'Calculou a fração do ano ao contrário.']],
                teclas: [[dig(I), 'ENTER', ...F.slice(0, ano).flatMap(f => [dig(f), '−'])], [dig(F[ano]), '÷'], [String(ano), '+']],
                comum: `Vá subtraindo as entradas do investimento até ver em que ano ele se paga. Depois divida o que faltava pela entrada desse ano. <b>A HP não tem tecla de payback:</b> a conta é a mesma na calculadora comum.`,
                passos: [
                    { t: `Digite <b>${dig(I)}</b> (investimento) e aperte <b>ENTER</b>.`, seq: ['ENTER'] },
                    ...F.slice(0, ano).map((f, k) => ({ t: `Ano ${k + 1}: digite <b>${dig(f)}</b> e aperte <b>−</b>.`, seq: ['-'] })),
                    { t: `O que sobra é pago no ano ${ano + 1}. Digite <b>${dig(F[ano])}</b> (entrada do ano ${ano + 1}) e aperte <b>÷</b>: é a fração do ano.`, seq: ['/'] },
                    { t: `Some os ${ano} anos completos: digite <b>${ano}</b> e aperte <b>+</b>.`, seq: ['+'] }]
            };
        },
        deflacao() {
            const sal = rnd(2000, 15000, 100), infl = pick([3.5, 4, 4.5, 5, 5.5, 6, 7, 8]);
            const aum = pick([0, 2, 3, 6, 8, 9, 10, 12].filter(a => Math.abs(a - infl) >= 1)); // evita variação real zero
            const novo = r2(sal * (1 + aum / 100));
            const certa = ((1 + aum / 100) / (1 + infl / 100) - 1) * 100;
            return {
                tema: 'contabil', titulo: 'Inflação · variação real (deflacionada)',
                enunciado: `Um salário passou de ${brl(sal)} para ${brl(novo)} em um ano em que a inflação foi de ${pct(infl)}. Qual foi a variação real do poder de compra?`,
                resumo: `${brl(sal)} → ${brl(novo)} · inflação ${pct(infl)} → variação real?`,
                correta: certa, fmt: pct,
                distr: [[aum - infl, 'Apenas subtraiu a inflação do aumento. A variação real exige dividir os fatores.'],
                    [aum, 'Esse é o aumento nominal, sem descontar a inflação.'],
                    [((1 + aum / 100) * (1 + infl / 100) - 1) * 100, 'Multiplicou pela inflação em vez de dividir.']],
                teclas: [[dig(sal), 'ENTER', dig(r2(100 + infl)), '%'], [dig(novo), 'Δ%']],
                comum: `Variação real = (1 + aumento) ÷ (1 + inflação) − 1. Na 12C: corrija o salário antigo pela inflação com a tecla % e compare com o novo usando Δ%.`,
                passos: [
                    { t: `Digite <b>${dig(sal)}</b> (salário antigo) e aperte <b>ENTER</b>.`, seq: ['ENTER'] },
                    { t: `Digite <b>${dig(r2(100 + infl))}</b> (100 + inflação) e aperte <b>%</b>: é o salário antigo corrigido.`, seq: ['pct'] },
                    { t: `Digite <b>${dig(novo)}</b> (salário novo) e aperte <b>Δ%</b>: é a variação real.`, seq: ['deltaPct'] }]
            };
        },
        taxaReal() {
            const inf = pick([3, 4, 4.5, 5, 5.5, 6, 7]);
            const nom = r2(inf + pick([3, 4, 5, 6, 7, 8]));
            const certa = ((1 + nom / 100) / (1 + inf / 100) - 1) * 100;
            const bInf = r2(100 + inf), bNom = r2(100 + nom);
            return {
                tema: 'taxas', titulo: 'Inflação · ganho real do investimento',
                enunciado: `Uma aplicação rendeu ${pct(nom)} no ano, enquanto a inflação (IPCA) no mesmo período foi de ${pct(inf)}. Qual foi o rendimento real (acima da inflação)?`,
                resumo: `rendeu ${pct(nom)} · inflação ${pct(inf)} → ganho real?`,
                correta: certa, fmt: pct,
                distr: [
                    [nom - inf, 'Apenas subtraiu a inflação do rendimento. O ganho real exige dividir os fatores: (1 + taxa) ÷ (1 + inflação) − 1.'],
                    [(nom / inf - 1) * 100, 'Dividiu as taxas diretamente sem somar 100 (ou 1).'],
                    [((1 + nom / 100) * (1 + inf / 100) - 1) * 100, 'Multiplicou os fatores em vez de dividir (acumulou a inflação no ganho).']
                ],
                teclas: [[dig(bInf), 'ENTER', dig(bNom), 'Δ%']],
                comum: `[(1 + ${dig(nom / 100)}) ÷ (1 + ${dig(inf / 100)}) − 1] × 100. <b>Truque da 12C:</b> usando 100 + inflação e 100 + rendimento, a tecla Δ% resolve em 4 toques!`,
                passos: [
                    { t: `Digite <b>${dig(bInf)}</b> (100 + inflação) e aperte <b>ENTER</b>.`, seq: ['ENTER'] },
                    { t: `Digite <b>${dig(bNom)}</b> (100 + rendimento) e aperte <b>Δ%</b> para ver o ganho real.`, seq: ['deltaPct'] }
                ]
            };
        }
    };

    // Tipos de questão que correspondem ao conteúdo do Exame de Suficiência (edital CFC/FGV,
    // Matemática Financeira e Estatística). O texto é o item do edital mostrado no selo.
    const CRC = {
        variacao: 'Variação dos índices',
        jurosParcelado: 'Séries de pagamentos uniformes',
        jurosSimples: 'Juros simples',
        montante: 'Juros compostos', capital: 'Juros compostos', taxa: 'Juros compostos', prazo: 'Juros compostos',
        aportesMensais: 'Séries de pagamentos uniformes', metaAporte: 'Séries de pagamentos uniformes',
        patrimonioMisto: 'Séries de pagamentos uniformes',
        vpl: 'Fluxo de caixa descontado e TMA', tir: 'Taxa Interna de Retorno (TIR)',
        price: 'Sistemas de amortização (Price)', parcelaEntrada: 'Sistemas de amortização (Price)',
        saldo: 'Sistemas de amortização (Price)', sac: 'Sistemas de amortização (SAC)',
        equivalente: 'Taxas proporcional e equivalente', taxaReal: 'Taxa de juros nominal e real',
        descontoComercial: 'Desconto comercial (por fora), simples', descontoRacional: 'Desconto racional (por dentro), composto',
        depreciacao: 'Depreciação (Contabilidade Geral)', payback: 'Payback', deflacao: 'Deflação e índices de inflação'
    };

    const TEMAS = {
        todos: { nome: 'Todos', ger: Object.keys(GERADORES) },
        crc: { nome: '🎯 Só CRC', ger: Object.keys(CRC).filter(k => GERADORES[k]) },
        diaadia: { nome: 'Dia a dia', ger: ['desconto', 'variacao', 'jurosParcelado', 'jurosSimples'] },
        compostos: { nome: 'Juros compostos', ger: ['montante', 'capital', 'taxa', 'prazo'] },
        investimentos: { nome: 'Investimentos', ger: ['aportesMensais', 'metaAporte', 'patrimonioMisto', 'vpl', 'tir'] },
        financiamento: { nome: 'Financiamentos', ger: ['price', 'parcelaEntrada', 'saldo', 'sac'] },
        taxas: { nome: 'Taxas e inflação', ger: ['equivalente', 'taxaReal', 'deflacao'] },
        descontos: { nome: 'Descontos de títulos', ger: ['descontoComercial', 'descontoRacional'] },
        contabil: { nome: 'Depreciação e payback', ger: ['depreciacao', 'payback'] }
    };

    function montarQuestao(tipo) {
        const q = GERADORES[tipo]();
        q.tipo = tipo;
        q.crc = CRC[tipo] || '';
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

    const API = { GERADORES, TEMAS, CRC, montarQuestao, saldoPrice, taxaPMT, npv, irr };
    global.HATreinoMotor = API;
    if (typeof module !== 'undefined' && module.exports) module.exports = API;

    /* =====================================================================
       Interface da prática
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
            card.innerHTML = `<p class="treino-intro">Situações reais de investimentos, financiamentos, compras e dia a dia — com números novos a cada vez. Resolva na calculadora, marque a alternativa e veja o passo a passo na 12C comparado com a calculadora comum.</p>
                <button type="button" class="btn-treino-principal" id="treino-comecar">Começar a praticar</button>`;
            $('treino-comecar').addEventListener('click', nova);
            return;
        }
        const letras = ['A', 'B', 'C', 'D'];
        const selo = questao.crc
            ? `<div class="selo-crc-linha"><span class="selo-crc">CRC</span> Cai no Exame de Suficiência · edital: <b>${questao.crc}</b></div>`
            : '';
        let h = `${selo}<div class="treino-tema">${questao.titulo}</div><p class="treino-enunciado">${questao.enunciado}</p><div class="treino-alts">`;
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
                fim: v => `Resultado: <b>${v}</b>. ${respondida ? 'Confira com a resposta do exercício, acima.' : 'Volte ao painel de exercícios, acima, e marque a alternativa.'}`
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
        resumo() { return ($('painel-treino').classList.contains('visivel') && questao && !respondida) ? (questao.crc ? '[CRC] ' : '') + questao.resumo : ''; }
    };
    desenhar();
})(typeof window !== 'undefined' ? window : globalThis);