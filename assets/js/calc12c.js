/* =========================================================================
   HAlexandre · Calculadora Financeira estilo 12C
   Motor completo (RPN, financeiro, datas, títulos, depreciação,
   estatística e programação) + interface.
   ========================================================================= */
(function (global) {
    'use strict';

    const VERSAO = '2.11.1';
    const LS_CHAVE = 'halexandre-12c-v2';
    const MAXV = 9.999999999e99;
    const FIN_KEYS = ['n', 'i', 'PV', 'PMT', 'FV'];
    const DIGITO = /^[0-9]$/;

    // Códigos de tecla (linha + coluna), como aparecem no modo de programação
    const KC = {
        n: 11, i: 12, PV: 13, PMT: 14, FV: 15, CHS: 16, '/': 10,
        yx: 21, inv: 22, pctT: 23, deltaPct: 24, pct: 25, EEX: 26, '*': 20,
        RS: 31, SST: 32, Rdown: 33, xy: 34, CLx: 35, ENTER: 36, '-': 30,
        ON: 41, f: 42, g: 43, STO: 44, RCL: 45, '.': 48, SIGMA: 49, '+': 40
    };

    /* ------------------------------------------------------------------ */
    /* Estado                                                              */
    /* ------------------------------------------------------------------ */
    function novoEstado() {
        return {
            p: [0, 0, 0, 0],          // X, Y, Z, T
            lastX: 0,
            lift: true,               // stack lift habilitado
            ent: null,                // digitação em andamento {m, e, nm, ne}
            fix: 2, sci: false,
            begin: false, dmy: false, c: false,
            fin: { n: 0, i: 0, PV: 0, PMT: 0, FV: 0 },
            R: Array(20).fill(0),     // R0..R9 e R.0..R.9 (índices 10..19)
            Nj: Array(20).fill(1),
            prog: [], pc: 0,
            finFlag: false,
            ligada: true
        };
    }

    let st = novoEstado();
    let buf = [];          // prefixos pendentes (f, g, STO, RCL, GTO)
    let prgm = false;      // modo de programação
    let rodando = false, parar = false, pausando = false;
    let erro = null;       // texto "Error n"
    let msg = null;        // mensagem temporária no visor
    let msgTimer = null;
    let aoMudar = function () {};
    let ultimo = null;     // última instrução executada (para as dicas)

    function E(n) { return { hp: n }; }

    /* ------------------------------------------------------------------ */
    /* Pilha                                                               */
    /* ------------------------------------------------------------------ */
    function subir() { const p = st.p; p[3] = p[2]; p[2] = p[1]; p[1] = p[0]; }
    function descer(v) { const p = st.p; p[0] = v; p[1] = p[2]; p[2] = p[3]; }
    function push(v) { fim(); if (st.lift) subir(); st.p[0] = chk(v); st.lift = true; }

    function chk(v) {
        if (!Number.isFinite(v)) throw E(0);
        if (Math.abs(v) > MAXV) v = Math.sign(v) * MAXV;
        if (v === 0) v = 0; // elimina -0
        return v;
    }

    function rnd(v, casas) {
        const d = casas === undefined ? st.fix : casas;
        const f = Math.pow(10, d);
        return Math.sign(v) * Math.round(Math.abs(v) * f + 1e-9) / f || 0;
    }

    /* ------------------------------------------------------------------ */
    /* Digitação                                                           */
    /* ------------------------------------------------------------------ */
    function iniciarEntrada() {
        if (!st.ent) {
            if (st.lift) subir();
            st.ent = { m: '', e: null, nm: false, ne: false };
            st.p[0] = 0;
        }
        return st.ent;
    }

    function digito(d) {
        const en = iniciarEntrada();
        if (en.e !== null) {
            if (d === '.') return;
            en.e = (en.e + d).slice(-2);
            return;
        }
        if (d === '.') {
            if (en.m.includes('.')) return;
            en.m = (en.m === '' ? '0' : en.m) + '.';
            return;
        }
        if (en.m.replace('.', '').length >= 10) return;
        en.m = en.m === '0' ? d : en.m + d;
    }

    function valorEntrada(en) {
        let m = en.m;
        if (m === '' || m === '.') m = en.e !== null ? '1' : '0';
        if (m.endsWith('.')) m += '0';
        let s = (en.nm ? '-' : '') + m;
        if (en.e !== null) s += 'e' + (en.ne ? '-' : '') + (en.e || '0');
        return chk(parseFloat(s));
    }

    function fim() {
        if (st.ent) { st.p[0] = valorEntrada(st.ent); st.ent = null; st.lift = true; }
    }

    function eex() {
        const en = iniciarEntrada();
        if (en.e === null) { if (en.m === '' || /^0?\.?0*$/.test(en.m)) en.m = '1'; en.e = ''; }
    }

    function chs() {
        if (st.ent) {
            if (st.ent.e !== null) st.ent.ne = !st.ent.ne; else st.ent.nm = !st.ent.nm;
        } else {
            st.p[0] = chk(-st.p[0]);
        }
    }

    function voltarDigito() { // g ←
        const en = st.ent;
        if (en) {
            if (en.e !== null) {
                if (en.e.length) en.e = en.e.slice(0, -1); else en.e = null;
            } else {
                en.m = en.m.slice(0, -1);
                if (en.m === '' || en.m === '-') { st.ent = null; st.p[0] = 0; st.lift = false; }
            }
        } else {
            st.p[0] = 0; st.lift = false;
        }
    }

    /* ------------------------------------------------------------------ */
    /* Operações                                                           */
    /* ------------------------------------------------------------------ */
    function binario(fn) {
        fim();
        const x = st.p[0], y = st.p[1];
        const r = chk(fn(x, y));
        st.lastX = x; descer(r); st.lift = true;
    }
    function unario(fn) {
        fim();
        const x = st.p[0];
        const r = chk(fn(x));
        st.lastX = x; st.p[0] = r; st.lift = true;
    }
    function comY(fn) { // %, %T, Δ%: mantêm Y
        fim();
        const x = st.p[0], y = st.p[1];
        const r = chk(fn(x, y));
        st.lastX = x; st.p[0] = r; st.lift = true;
    }
    function fatorial(x) {
        if (!Number.isInteger(x) || x < 0 || x > 69) throw E(0);
        let r = 1; for (let k = 2; k <= x; k++) r *= k; return r;
    }

    /* ------------------------------------------------------------------ */
    /* Matemática financeira                                               */
    /* ------------------------------------------------------------------ */
    function newton(fn, chutes, minX, escala) {
        const tol = 1e-9 * Math.max(1, escala);
        for (const c0 of chutes) {
            let x = c0;
            for (let it = 0; it < 300; it++) {
                const f0 = fn(x);
                if (!Number.isFinite(f0)) break;
                if (Math.abs(f0) < tol * 1e-3) return x;
                const h = Math.max(1e-7, Math.abs(x) * 1e-7);
                const d = (fn(x + h) - fn(x - h)) / (2 * h);
                if (!Number.isFinite(d) || d === 0) break;
                let nx = x - f0 / d;
                if (nx <= minX) nx = (x + minX) / 2;
                if (Math.abs(nx - x) < 1e-13 * Math.max(1, Math.abs(x))) { x = nx; break; }
                x = nx;
            }
            const fx = fn(x);
            if (Number.isFinite(x) && x > minX && Number.isFinite(fx) && Math.abs(fx) < tol) return x;
        }
        return null;
    }

    function fatorImpar(i, fr) { // período fracionário (odd period)
        if (fr <= 0) return 1;
        return st.c ? Math.pow(1 + i, fr) : 1 + i * fr;
    }

    function residuoTVM(n, iPct, pv, pmt, fv) {
        const i = iPct / 100, s = st.begin ? 1 : 0;
        const N = Math.floor(n + 1e-12), fr = n - N > 1e-12 ? n - N : 0;
        if (Math.abs(i) < 1e-14) return pv + pmt * N + fv;
        const v = Math.pow(1 + i, -N);
        return pv * fatorImpar(i, fr) + (1 + i * s) * pmt * (1 - v) / i + fv * v;
    }

    function calcTVM(k) {
        fim();
        const f = st.fin;
        const i = f.i / 100, s = st.begin ? 1 : 0;
        let res;

        if (k === 'n') {
            if (i <= -1) throw E(5);
            let n;
            if (Math.abs(i) < 1e-14) {
                if (f.PMT === 0) throw E(5);
                n = -(f.PV + f.FV) / f.PMT;
            } else {
                const A = f.PMT * (1 + i * s) / i;
                const razao = (A - f.FV) / (f.PV + A);
                if (!(razao > 0)) throw E(5);
                n = Math.log(razao) / Math.log(1 + i);
            }
            if (!Number.isFinite(n) || n <= 0) throw E(5);
            const fl = Math.floor(n);
            res = (n - fl < 0.005) ? fl : Math.ceil(n); // a 12C arredonda n para cima
            if (res <= 0) res = 1;
        } else if (k === 'i') {
            if (f.n <= 0) throw E(5);
            const escala = Math.max(Math.abs(f.PV), Math.abs(f.PMT), Math.abs(f.FV));
            const r = newton(x => residuoTVM(f.n, x, f.PV, f.PMT, f.FV),
                [1, 5, 0.1, 15, 40, 0.01, -5, 100], -99.9999999, escala);
            if (r === null) throw E(5);
            res = r;
        } else {
            if (i <= -1) throw E(5);
            const N = Math.floor(f.n + 1e-12), fr = f.n - N > 1e-12 ? f.n - N : 0;
            const zero = Math.abs(i) < 1e-14;
            const v = zero ? 1 : Math.pow(1 + i, -N);
            const a = zero ? N : (1 - v) / i;     // fator de anuidade
            const kk = zero ? 1 : fatorImpar(i, fr);
            const b = zero ? 1 : 1 + i * s;
            if (k === 'PV') res = -(b * f.PMT * a + f.FV * v) / kk;
            else if (k === 'FV') res = -(f.PV * kk + b * f.PMT * a) / v;
            else { // PMT
                if (N === 0 || a === 0) throw E(5);
                res = -(f.PV * kk + f.FV * v) / (b * a);
            }
        }
        res = chk(res);
        f[k] = res;
        st.p[0] = res;
        st.lift = true;
    }

    function teclaTVM(k, eraFin) {
        if (st.ent || !eraFin) {
            fim();
            st.fin[k] = st.p[0];
            st.lift = true;
            if (ultimo) ultimo.acao = 'guardou';
        } else {
            calcTVM(k);
            if (ultimo) ultimo.acao = 'calculou';
        }
        st.finFlag = true;
    }

    function amort() {
        fim();
        const x = st.p[0];
        if (!Number.isInteger(x) || x <= 0) throw E(5);
        const f = st.fin, i = f.i / 100;
        const pmt = rnd(f.PMT);
        let pv = f.PV, jT = 0, aT = 0;
        for (let k = 0; k < x; k++) {
            const primeiro = st.begin && (f.n + k) === 0;
            const juros = primeiro ? 0 : -rnd(pv * i);
            const princ = pmt - juros;
            pv = rnd(pv + princ, 9);
            jT += juros; aT += princ;
        }
        f.n += x;
        f.PV = chk(pv);
        st.lastX = x;
        st.p = [chk(rnd(jT, 9)), chk(rnd(aT, 9)), x, st.p[1]];
        st.lift = true;
    }

    function jurosSimples() {
        fim();
        const f = st.fin;
        const base = -f.PV * (f.i / 100) * f.n;
        st.p = [chk(base / 360), chk(-f.PV), chk(base / 365), st.p[0]];
        st.lift = true;
    }

    function npvTaxa(iPct) {
        const i = iPct / 100;
        const n = st.fin.n;
        let s = st.R[0], t = 0;
        for (let j = 1; j <= n; j++) {
            for (let k = 0; k < st.Nj[j]; k++) { t++; s += st.R[j] / Math.pow(1 + i, t); }
        }
        return s;
    }
    function validarFluxos() {
        const n = st.fin.n;
        if (!Number.isInteger(n) || n < 0 || n > 19) throw E(6);
    }
    function npv() {
        fim(); validarFluxos();
        const v = chk(npvTaxa(st.fin.i));
        st.fin.PV = v; st.p[0] = v; st.lift = true;
    }
    function irr() {
        fim(); validarFluxos();
        const vals = [st.R[0]];
        for (let j = 1; j <= st.fin.n; j++) vals.push(st.R[j]);
        if (!(vals.some(v => v > 0) && vals.some(v => v < 0))) throw E(3);
        const escala = Math.max(...vals.map(Math.abs));
        const r = newton(npvTaxa, [10, 1, 0.1, 30, 80, 200, -10, -50, -90], -99.9999999, escala);
        if (r === null) throw E(3);
        st.fin.i = chk(r); st.p[0] = st.fin.i; st.lift = true;
    }
    function cf0() { fim(); st.R[0] = st.p[0]; st.Nj[0] = 1; st.fin.n = 0; st.lift = true; }
    function cfj() {
        fim();
        const n = Math.round(st.fin.n) + 1;
        if (n > 19 || n < 1) throw E(6);
        st.R[n] = st.p[0]; st.Nj[n] = 1; st.fin.n = n; st.lift = true;
    }
    function nj() {
        fim();
        const v = st.p[0];
        if (!Number.isInteger(v) || v < 1 || v > 99) throw E(6);
        st.Nj[Math.round(st.fin.n)] = v; st.lift = true;
    }

    function depreciacao(tipo) {
        fim();
        const j = st.p[0];
        const { n, PV, FV, i } = st.fin;
        if (!Number.isInteger(j) || j < 1 || !(n > 0) || j > n) throw E(5);
        let d = 0, resto = 0;
        if (tipo === 'SL') {
            d = (PV - FV) / n;
            resto = PV - FV - j * d;
        } else if (tipo === 'SOYD') {
            const soma = n * (n + 1) / 2;
            let acc = 0;
            for (let k = 1; k <= j; k++) { d = (PV - FV) * (n - k + 1) / soma; acc += d; }
            resto = PV - FV - acc;
        } else { // DB
            let livro = PV;
            for (let k = 1; k <= j; k++) {
                d = livro * (i / 100) / n;
                if (livro - d < FV) d = Math.max(0, livro - FV);
                livro -= d;
            }
            resto = livro - FV;
        }
        st.lastX = j;
        st.p = [chk(d), chk(resto), st.p[1], st.p[2]];
        st.lift = true;
    }

    /* ------------------------------------------------------------------ */
    /* Datas                                                               */
    /* ------------------------------------------------------------------ */
    const DIA = 864e5;
    function lerData(v) {
        if (!(v > 0)) throw E(8);
        const s = v.toFixed(6);
        const [a, b] = s.split('.');
        const y = +b.slice(2, 6);
        let d, m;
        if (st.dmy) { d = +a; m = +b.slice(0, 2); } else { m = +a; d = +b.slice(0, 2); }
        const dt = new Date(0); dt.setUTCFullYear(y, m - 1, d); dt.setUTCHours(0, 0, 0, 0);
        if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) throw E(8);
        const dias = Math.round(dt.getTime() / DIA);
        verificarFaixa(dias);
        return { d, m, y, dias };
    }
    function verificarFaixa(dias) {
        const ini = Math.round(Date.UTC(1582, 9, 15) / DIA), fimD = Math.round(Date.UTC(4046, 10, 25) / DIA);
        if (dias < ini || dias > fimD) throw E(8);
    }
    function partesDia(dias) {
        const dt = new Date(dias * DIA);
        return { d: dt.getUTCDate(), m: dt.getUTCMonth() + 1, y: dt.getUTCFullYear(), sem: (dt.getUTCDay() + 6) % 7 + 1 };
    }
    function valorData(pp) {
        const v = st.dmy ? pp.d + pp.m / 100 + pp.y / 1e6 : pp.m + pp.d / 100 + pp.y / 1e6;
        return Number(v.toFixed(6));
    }
    let visorData = null;
    function dataMaisDias() {
        fim();
        const dias = Math.trunc(st.p[0]);
        const base = lerData(st.p[1]);
        const nd = base.dias + dias;
        verificarFaixa(nd);
        const pp = partesDia(nd);
        st.lastX = st.p[0];
        descer(valorData(pp));
        st.lift = true;
        const dd = String(pp.d).padStart(2, '0'), mm = String(pp.m).padStart(2, '0');
        visorData = (st.dmy ? `${pp.d},${mm}.${pp.y}` : `${pp.m},${dd}.${pp.y}`) + '  ' + pp.sem;
    }
    function deltaDias() {
        fim();
        const d1 = lerData(st.p[1]), d2 = lerData(st.p[0]);
        const real = d2.dias - d1.dias;
        let D1 = d1.d, D2 = d2.d;
        if (D1 === 31) D1 = 30;
        if (D2 === 31 && D1 >= 30) D2 = 30;
        const d360 = 360 * (d2.y - d1.y) + 30 * (d2.m - d1.m) + (D2 - D1);
        st.lastX = st.p[0];
        st.p[0] = real; st.p[1] = d360;
        st.lift = true;
    }

    /* ------------------------------------------------------------------ */
    /* Títulos (PRICE / YTM) – cupom semestral, base real/real             */
    /* ------------------------------------------------------------------ */
    function prepararTitulo() {
        fim();
        const S = lerData(st.p[1]), M = lerData(st.p[0]);
        if (S.dias >= M.dias) throw E(8);
        const cupom = (kk) => {
            let mm = M.m - 1 - 6 * kk;
            const yy = M.y + Math.floor(mm / 12);
            mm = ((mm % 12) + 12) % 12;
            const ultimo = new Date(Date.UTC(yy, mm + 1, 0)).getUTCDate();
            return Math.round(Date.UTC(yy, mm, Math.min(M.d, ultimo)) / DIA);
        };
        let kk = 1;
        while (cupom(kk) > S.dias) kk++;
        const pcd = cupom(kk), ncd = cupom(kk - 1);
        const Ed = ncd - pcd, A = S.dias - pcd;
        return { N: kk, E: Ed, A, DSC: Ed - A };
    }
    function precoTitulo(yPct, cpn, b) {
        const y = yPct / 200, C = cpn / 2, fr = b.DSC / b.E;
        let P;
        if (b.N === 1) {
            P = (100 + C) / (1 + fr * y);
        } else {
            P = 100 / Math.pow(1 + y, b.N - 1 + fr);
            for (let k = 1; k <= b.N; k++) P += C / Math.pow(1 + y, k - 1 + fr);
        }
        return P - (b.A / b.E) * C;
    }
    function price() {
        const b = prepararTitulo();
        const P = chk(precoTitulo(st.fin.i, st.fin.PMT, b));
        const acc = chk((b.A / b.E) * st.fin.PMT / 2);
        st.fin.PV = P;
        st.lastX = st.p[0];
        st.p = [P, acc, st.p[2], st.p[3]];
        st.lift = true;
    }
    function ytm() {
        const b = prepararTitulo();
        const alvo = st.fin.PV;
        if (!(alvo > 0)) throw E(5);
        const r = newton(y => precoTitulo(y, st.fin.PMT, b) - alvo, [5, 1, 10, 20, 0.5, 50], -199.99, 100);
        if (r === null) throw E(5);
        st.fin.i = chk(r);
        st.lastX = st.p[0];
        descer(st.fin.i);
        st.lift = true;
    }

    /* ------------------------------------------------------------------ */
    /* Estatística (R1..R6)                                                */
    /* ------------------------------------------------------------------ */
    function sigma(sinal) {
        fim();
        const x = st.p[0], y = st.p[1], R = st.R;
        R[1] += sinal; R[2] += sinal * x; R[3] += sinal * x * x;
        R[4] += sinal * y; R[5] += sinal * y * y; R[6] += sinal * x * y;
        st.lastX = x;
        st.p[0] = R[1];
        st.lift = false;
    }
    function dois(xv, yv) {
        fim();
        const p = st.p;
        st.p = st.lift ? [xv, yv, p[0], p[1]] : [xv, yv, p[1], p[2]];
        st.lift = true;
    }
    function media() {
        const n = st.R[1]; if (n === 0) throw E(2);
        dois(chk(st.R[2] / n), chk(st.R[4] / n));
    }
    function desvio() {
        const R = st.R, n = R[1]; if (n < 2) throw E(2);
        const den = n * (n - 1);
        const vx = Math.max(0, (n * R[3] - R[2] * R[2]) / den);
        const vy = Math.max(0, (n * R[5] - R[4] * R[4]) / den);
        dois(chk(Math.sqrt(vx)), chk(Math.sqrt(vy)));
    }
    function regressao() {
        const R = st.R, n = R[1];
        const Sxx = n * R[3] - R[2] * R[2], Syy = n * R[5] - R[4] * R[4], Sxy = n * R[6] - R[2] * R[4];
        if (n < 2 || Sxx === 0 || Syy <= 0) throw E(2);
        const b = Sxy / Sxx, a = (R[4] - b * R[2]) / n;
        return { a, b, r: Sxy / Math.sqrt(Sxx * Syy) };
    }
    function estimar(qual) {
        fim();
        const reg = regressao(), v = st.p[0];
        let est;
        if (qual === 'y') est = reg.a + reg.b * v;
        else { if (reg.b === 0) throw E(2); est = (v - reg.a) / reg.b; }
        st.lastX = v;
        st.p = [chk(est), chk(reg.r), st.p[1], st.p[2]];
        st.lift = true;
    }
    function mediaPonderada() {
        if (st.R[2] === 0) throw E(2);
        push(st.R[6] / st.R[2]);
    }

    /* ------------------------------------------------------------------ */
    /* Limpezas                                                            */
    /* ------------------------------------------------------------------ */
    function limparFin() { st.fin = { n: 0, i: 0, PV: 0, PMT: 0, FV: 0 }; }
    function limparReg() {
        st.ent = null; st.p = [0, 0, 0, 0]; st.lastX = 0;
        limparFin(); st.R = Array(20).fill(0); st.Nj = Array(20).fill(1);
        st.lift = true;
    }
    function limparSigma() {
        st.ent = null;
        for (let k = 1; k <= 6; k++) st.R[k] = 0;
        st.p = [0, 0, 0, 0]; st.lift = true;
    }

    /* ------------------------------------------------------------------ */
    /* Coleta de teclas com prefixo                                        */
    /* ------------------------------------------------------------------ */
    function coletarNovo(key) {
        if (key === 'f' || key === 'g' || key === 'STO' || key === 'RCL') { buf = [key]; return null; }
        return [key];
    }
    function coletar(key) {
        const b = buf;
        if (b.length === 0) return coletarNovo(key);
        const h = b[0];
        const recomecar = () => { buf = []; return coletarNovo(key); };

        if (h === 'f') {
            if (key === 'f') { buf = []; return null; }
            if (key === 'g') { buf = ['g']; return null; }
            buf = []; return ['f', key];
        }
        if (h === 'g') {
            if (b.length === 1) {
                if (key === 'g') { buf = []; return null; }
                if (key === 'f') { buf = ['f']; return null; }
                if (key === 'Rdown') { buf = ['g', 'Rdown']; return null; }
                buf = []; return ['g', key];
            }
            // GTO nn ou GTO . nn
            if (key === '.' && b.length === 2) { b.push('.'); return null; }
            if (DIGITO.test(key)) {
                b.push(key);
                if (b.slice(2).filter(k => k !== '.').length === 2) { const ins = b.slice(); buf = []; return ins; }
                return null;
            }
            return recomecar();
        }
        // STO / RCL
        const resto = b.slice(1);
        if (DIGITO.test(key)) {
            if (resto[0] === 'g') return recomecar();
            const ins = b.concat(key); buf = []; return ins;
        }
        if (key === '.' && !resto.includes('.') && resto[0] !== 'g') { b.push('.'); return null; }
        if (resto.length === 0) {
            if (FIN_KEYS.includes(key)) { buf = []; return [h, key]; }
            if (h === 'STO' && key === 'EEX') { buf = []; return ['STO', 'EEX']; }
            if (h === 'STO' && ['+', '-', '*', '/'].includes(key)) { b.push(key); return null; }
            if (h === 'RCL' && key === 'g') { b.push('g'); return null; }
        }
        if (h === 'RCL' && resto.length === 1 && resto[0] === 'g' && (key === 'PMT' || key === 'FV')) {
            buf = []; return ['RCL', 'g', key];
        }
        return recomecar();
    }

    function indiceReg(partes) {
        const ponto = partes.includes('.');
        const d = +partes[partes.length - 1];
        return ponto ? 10 + d : d;
    }

    /* ------------------------------------------------------------------ */
    /* Execução de uma instrução                                           */
    /* ------------------------------------------------------------------ */
    function exec(ins) {
        const k = ins[0];
        const eraFin = st.finFlag;
        st.finFlag = false;

        if (DIGITO.test(k) || k === '.') { digito(k); return {}; }

        switch (k) {
            case 'EEX': eex(); break;
            case 'CHS': chs(); break;
            case 'ENTER': fim(); subir(); st.lift = false; break;
            case 'CLx': st.ent = null; st.p[0] = 0; st.lift = false; break;
            case 'xy': { fim(); const t = st.p[0]; st.p[0] = st.p[1]; st.p[1] = t; st.lift = true; break; }
            case 'Rdown': { fim(); const p = st.p; st.p = [p[1], p[2], p[3], p[0]]; st.lift = true; break; }
            case '+': binario((x, y) => y + x); break;
            case '-': binario((x, y) => y - x); break;
            case '*': binario((x, y) => y * x); break;
            case '/': binario((x, y) => { if (x === 0) throw E(0); return y / x; }); break;
            case 'yx': binario((x, y) => Math.pow(y, x)); break;
            case 'inv': unario(x => { if (x === 0) throw E(0); return 1 / x; }); break;
            case 'pct': comY((x, y) => y * x / 100); break;
            case 'pctT': comY((x, y) => { if (y === 0) throw E(0); return x / y * 100; }); break;
            case 'deltaPct': comY((x, y) => { if (y === 0) throw E(0); return (x - y) / y * 100; }); break;
            case 'SIGMA': sigma(1); break;
            case 'n': case 'i': case 'PV': case 'PMT': case 'FV': teclaTVM(k, eraFin); break;
            case 'RS': return { halt: true };
            case 'f': return execF(ins[1]) || {};
            case 'g': return execG(ins, eraFin) || {};
            case 'STO': execSTO(ins.slice(1)); break;
            case 'RCL': execRCL(ins.slice(1)); break;
            default: break;
        }
        return {};
    }

    function execF(k) {
        if (DIGITO.test(k)) { fim(); st.fix = +k; st.sci = false; return; }
        switch (k) {
            case '.': fim(); st.sci = true; break;
            case 'n': amort(); break;
            case 'i': jurosSimples(); break;
            case 'PV': npv(); break;
            case 'PMT': unario(x => rnd(x)); break;
            case 'FV': irr(); break;
            case 'yx': price(); break;
            case 'inv': ytm(); break;
            case 'pctT': depreciacao('SL'); break;
            case 'deltaPct': depreciacao('SOYD'); break;
            case 'pct': depreciacao('DB'); break;
            case 'SST': limparSigma(); break;
            case 'Rdown': st.pc = 0; break;
            case 'xy': limparFin(); break;
            case 'CLx': limparReg(); break;
            default: break;
        }
    }

    function execG(ins, eraFin) {
        const k = ins[1];
        switch (k) {
            case 'n': unario(x => x * 12); st.fin.n = st.p[0]; st.finFlag = true; break;
            case 'i': unario(x => x / 12); st.fin.i = st.p[0]; st.finFlag = true; break;
            case 'PV': cf0(); break;
            case 'PMT': cfj(); break;
            case 'FV': nj(); break;
            case 'yx': unario(x => { if (x < 0) throw E(0); return Math.sqrt(x); }); break;
            case 'inv': unario(x => Math.exp(x)); break;
            case 'pctT': unario(x => { if (x <= 0) throw E(0); return Math.log(x); }); break;
            case 'deltaPct': unario(x => x - Math.trunc(x)); break;
            case 'pct': unario(x => Math.trunc(x)); break;
            case 'RS': fim(); return { pause: true };
            case 'xy': fim(); return { cond: st.p[0] <= st.p[1] };
            case 'CLx': fim(); return { cond: st.p[0] === 0 };
            case 'ENTER': push(st.lastX); break;
            case 'CHS': dataMaisDias(); break;
            case 'EEX': deltaDias(); break;
            case '7': st.begin = true; break;
            case '8': st.begin = false; break;
            case '4': st.dmy = true; break;
            case '5': st.dmy = false; break;
            case '6': mediaPonderada(); break;
            case '*': unario(x => x * x); break;
            case '1': estimar('x'); break;
            case '2': estimar('y'); break;
            case '3': unario(fatorial); break;
            case '-': voltarDigito(); break;
            case '0': media(); break;
            case '.': desvio(); break;
            case 'SIGMA': sigma(-1); break;
            default: if (eraFin) st.finFlag = eraFin; break;
        }
    }

    function execSTO(r) {
        fim();
        const x = st.p[0];
        if (r[0] === 'EEX') { st.c = !st.c; return; }
        if (FIN_KEYS.includes(r[0])) { st.fin[r[0]] = x; st.lift = true; return; }
        const op = ['+', '-', '*', '/'].includes(r[0]) ? r[0] : null;
        const idx = indiceReg(op ? r.slice(1) : r);
        if (op) {
            const a = st.R[idx];
            let v;
            if (op === '+') v = a + x; else if (op === '-') v = a - x;
            else if (op === '*') v = a * x;
            else { if (x === 0) throw E(0); v = a / x; }
            if (!Number.isFinite(v) || Math.abs(v) > MAXV) throw E(1);
            st.R[idx] = v;
        } else {
            st.R[idx] = x;
        }
        st.lift = true;
    }

    function execRCL(r) {
        if (r[0] === 'g') {
            fim();
            const n = Math.round(st.fin.n);
            if (r[1] === 'PMT') { push(st.R[n]); st.fin.n = Math.max(0, n - 1); }
            else push(st.Nj[n]);
            return;
        }
        if (FIN_KEYS.includes(r[0])) { push(st.fin[r[0]]); return; }
        push(st.R[indiceReg(r)]);
    }

    /* ------------------------------------------------------------------ */
    /* Programação                                                         */
    /* ------------------------------------------------------------------ */
    function codigo(k) { return DIGITO.test(k) ? k : String(KC[k]); }
    function textoLinha(n) {
        const nn = String(n).padStart(2, '0');
        if (n === 0) return nn + '-';
        const ins = st.prog[n - 1];
        let partes;
        if (ins[0] === 'g' && ins[1] === 'Rdown') {
            partes = ['43,33', ins.slice(2).filter(k => k !== '.').join('')];
        } else {
            partes = ins.map(codigo);
        }
        return nn + '-' + partes.map(p => p.padStart(3, ' ')).join(' ');
    }
    function numeroGTO(ins) { return +ins.slice(2).filter(k => k !== '.').join(''); }

    function textoMem() {
        const linhas = st.prog.length;
        const P = linhas <= 8 ? 8 : 8 + 7 * Math.ceil((linhas - 8) / 7);
        const r = 20 - (P - 8) / 7;
        return 'P-' + String(P).padStart(2, '0') + ' r-' + String(r).padStart(2, '0');
    }

    function mostrarMsg(texto, ms) {
        msg = texto;
        clearTimeout(msgTimer);
        if (ms) msgTimer = setTimeout(() => { msg = null; aoMudar(); }, ms);
    }

    function teclaProgramacao(key) {
        const ins = coletar(key);
        if (!ins) return;
        const s = ins.join(' ');
        if (s === 'f RS') { prgm = false; st.pc = 0; return; }
        if (s === 'f Rdown') { st.prog = []; st.pc = 0; return; }
        if (s === 'SST') { st.pc = st.pc >= st.prog.length ? 0 : st.pc + 1; return; }
        if (s === 'g SST') { st.pc = st.pc === 0 ? st.prog.length : st.pc - 1; return; }
        if (ins[0] === 'g' && ins[1] === 'Rdown' && ins[2] === '.') {
            const n = numeroGTO(ins); if (n > st.prog.length) throw E(4); st.pc = n; return;
        }
        if (s === 'g -') { if (st.pc > 0) { st.prog.splice(st.pc - 1, 1); st.pc--; } return; }
        if (s === 'g 9') { mostrarMsg(textoMem(), 1600); return; }
        if (s === 'f ENTER') return;
        if (st.prog.length >= 99) throw E(4);
        st.prog.splice(st.pc, 0, ins);
        st.pc++;
    }

    function execProg(ins) {
        if (ins[0] === 'g' && ins[1] === 'Rdown') {
            const n = numeroGTO(ins);
            if (n > st.prog.length) throw E(4);
            return { jump: n };
        }
        return exec(ins);
    }

    function esperar(ms) { return new Promise(r => setTimeout(r, ms)); }

    async function rodar(umPasso) {
        if (!st.prog.length) return;
        rodando = true; parar = false; aoMudar();
        let prox = st.pc === 0 ? 1 : st.pc, cont = 0;
        try {
            fim();
            while (true) {
                if (prox < 1 || prox > st.prog.length) { st.pc = 0; break; }
                const ins = st.prog[prox - 1];
                st.pc = prox;
                let seg = prox + 1;
                const r = execProg(ins) || {};
                if (r.jump !== undefined) { if (r.jump === 0) { st.pc = 0; break; } seg = r.jump; }
                if (r.cond === false) seg++;
                if (r.halt) { st.pc = seg > st.prog.length ? 0 : seg; break; }
                prox = seg;
                if (r.pause) { pausando = true; aoMudar(); await esperar(1000); pausando = false; }
                if (umPasso) { st.pc = prox > st.prog.length ? 0 : prox; break; }
                if (parar) { st.pc = prox > st.prog.length ? 0 : prox; break; }
                if (++cont % 200 === 0) { aoMudar(); await esperar(0); }
            }
        } catch (e) { tratarErro(e); }
        rodando = false; pausando = false;
        salvar(); aoMudar();
    }

    /* ------------------------------------------------------------------ */
    /* Entrada principal das teclas                                        */
    /* ------------------------------------------------------------------ */
    function executarManual(ins) {
        ultimo = { ins: ins.slice(), acao: null };
        const s = ins.join(' ');
        if (s === 'f RS') { prgm = true; return; }
        if (s === 'RS') { rodar(false); return; }
        if (s === 'SST') {
            if (!st.prog.length) return;
            const prox = st.pc === 0 ? 1 : st.pc;
            const salvoPc = st.pc;
            st.pc = prox; mostrarMsg(textoLinha(prox), 450); st.pc = salvoPc;
            setTimeout(() => rodar(true), 460);
            return;
        }
        if (s === 'g SST') {
            st.pc = st.pc > 0 ? st.pc - 1 : st.prog.length;
            mostrarMsg(textoLinha(st.pc), 700);
            return;
        }
        if (s === 'g 9') { mostrarMsg(textoMem(), 1600); return; }
        if (s === 'f ENTER') {
            fim();
            const a = Math.abs(st.p[0]);
            const dig = a === 0 ? '0000000000' : a.toExponential(9).split('e')[0].replace('.', '');
            mostrarMsg(dig, 1600);
            return;
        }
        if (ins[0] === 'g' && ins[1] === 'Rdown') {
            const n = numeroGTO(ins);
            if (n > st.prog.length) throw E(4);
            st.pc = n;
            return;
        }
        exec(ins);
    }

    function tratarErro(e) {
        if (e && e.hp !== undefined) erro = 'Error ' + e.hp;
        else { if (global.console) console.error(e); erro = 'Error 9'; }
        buf = []; st.ent = null;
    }

    function tecla(key) {
        if (rodando) { if (key === 'RS') parar = true; return; }
        if (!st.ligada) { if (key === 'ON') { st.ligada = true; salvar(); aoMudar(); } return; }
        if (key === 'ON') { st.ligada = false; buf = []; erro = null; msg = null; visorData = null; salvar(); aoMudar(); return; }
        if (erro) { erro = null; buf = []; aoMudar(); return; }
        msg = null; clearTimeout(msgTimer); visorData = null; ultimo = null;
        try {
            if (prgm) teclaProgramacao(key);
            else { const ins = coletar(key); if (ins) executarManual(ins); }
        } catch (e) { tratarErro(e); }
        salvar(); aoMudar();
    }

    /* ------------------------------------------------------------------ */
    /* Visor                                                               */
    /* ------------------------------------------------------------------ */
    function agrupar(s) { return s.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }
    function fmtSci(v) {
        if (v === 0) return '0,000000  00';
        const neg = v < 0, a = Math.abs(v);
        let e = Math.floor(Math.log10(a));
        let ms = (a / Math.pow(10, e)).toFixed(6);
        if (+ms >= 10) { e++; ms = (a / Math.pow(10, e)).toFixed(6); }
        if (+ms < 1) { e--; ms = (a / Math.pow(10, e)).toFixed(6); }
        return (neg ? '-' : '') + ms.replace('.', ',') + ' ' + (e < 0 ? '-' : ' ') + String(Math.abs(e)).padStart(2, '0');
    }
    function formatar(v) {
        if (!Number.isFinite(v)) return 'Error 0';
        if (v === 0) v = 0;
        if (st.sci) return fmtSci(v);
        const a = Math.abs(v);
        if (a >= 1e10) return fmtSci(v);
        const intD = a < 1 ? 1 : Math.floor(Math.log10(a)) + 1;
        const d = Math.min(st.fix, Math.max(0, 10 - intD));
        const s = a.toFixed(d);
        const [ip, dp] = s.split('.');
        if (ip.length > 10) return fmtSci(v);
        if (v !== 0 && Number(s) === 0) return fmtSci(v);
        return (v < 0 ? '-' : '') + agrupar(ip) + ',' + (dp || '');
    }
    function textoEntrada(en) {
        let m = en.m;
        if (m === '') m = en.e !== null ? '1' : '0';
        const ponto = m.includes('.');
        const [ip, dp] = m.split('.');
        let s = (en.nm ? '-' : '') + agrupar(ip || '0') + (ponto ? ',' + (dp || '') : '');
        if (en.e !== null) s += '  ' + (en.ne ? '-' : ' ') + (en.e || '').padStart(2, '0');
        return s;
    }
    function textoVisor() {
        if (!st.ligada) return '';
        if (erro) return erro;
        if (rodando && !pausando) return 'running';
        if (msg) return msg;
        if (prgm) return textoLinha(st.pc);
        if (visorData) return visorData;
        if (st.ent) return textoEntrada(st.ent);
        return formatar(st.p[0]);
    }

    /* ------------------------------------------------------------------ */
    /* Persistência (memória contínua)                                     */
    /* ------------------------------------------------------------------ */
    function salvar() {
        try { if (global.localStorage) global.localStorage.setItem(LS_CHAVE, JSON.stringify(st)); } catch (e) { /* ignora */ }
    }
    function carregar() {
        try {
            const raw = global.localStorage && global.localStorage.getItem(LS_CHAVE);
            if (!raw) return;
            const dados = JSON.parse(raw);
            const base = novoEstado();
            st = Object.assign(base, dados);
            st.fin = Object.assign(novoEstado().fin, dados.fin || {});
            if (!Array.isArray(st.p) || st.p.length !== 4) st.p = [0, 0, 0, 0];
            if (!Array.isArray(st.R) || st.R.length !== 20) st.R = Array(20).fill(0);
            if (!Array.isArray(st.Nj) || st.Nj.length !== 20) st.Nj = Array(20).fill(1);
            if (!Array.isArray(st.prog)) st.prog = [];
        } catch (e) { st = novoEstado(); }
    }

    /* ------------------------------------------------------------------ */
    /* API                                                                 */
    /* ------------------------------------------------------------------ */
    const Calc = {
        VERSAO,
        tecla,
        teclas(lista) { lista.forEach(tecla); },
        carregar,
        reset() { st = novoEstado(); buf = []; prgm = false; erro = null; msg = null; visorData = null; },
        get estado() { return st; },
        get visor() { return textoVisor(); },
        get erro() { return erro; },
        get prgm() { return prgm; },
        get rodando() { return rodando; },
        get prefixo() { return buf[0] || null; },
        get pendente() { return buf.slice(); },
        get ultimo() { return ultimo; },
        formatar,
        aoMudar(fn) { aoMudar = fn; },
        esperarFim: async function () { while (rodando) await esperar(5); }
    };

    global.Calc12C = Calc;
    if (typeof module !== 'undefined' && module.exports) module.exports = Calc;
})(typeof window !== 'undefined' ? window : globalThis);
