# Calculadora Financeira estilo 12C · HAlexandre

Calculadora financeira RPN inspirada na clássica 12C, feita para usar no celular (atalho na tela de início do iPhone) e no computador.

**Acesse:** https://halexandre1.github.io/Calculadora_12C/

## O que ela faz
- Pilha RPN de 4 níveis (X, Y, Z, T), LSTx e memória contínua (nada se perde ao fechar)
- Juros compostos: n, i, PV, PMT, FV, modo BEGIN/END, 12× e 12÷, período fracionário (indicador C)
- Fluxo de caixa: CF₀, CFⱼ, Nⱼ, NPV e IRR
- Amortização (AMORT), juros simples (INT) e arredondamento (RND)
- Títulos: PRICE e YTM (cupom semestral, base real/real)
- Depreciação: SL, SOYD e DB
- Datas: DATE e ΔDYS (corridos e 30/360), formatos D.MY e M.DY
- Estatística: Σ+, Σ−, média, desvio padrão, média ponderada, regressão (x̂,r e ŷ,r)
- Matemática: yˣ, √x, 1/x, eˣ, LN, n!, x², FRAC, INTG, %, %T, Δ%
- Memórias STO/RCL 0–9 e ,0–,9, com aritmética (STO + − × ÷)
- Programação: P/R, R/S, SST, BST, GTO, x≤y, x=0, PSE, MEM, até 99 linhas

## 📝 Praticar · situações reais
Questões práticas com números novos a cada vez, em 5 assuntos: dia a dia (desconto, acréscimo, variação, juros de parcelado e de atraso), juros compostos, investimentos (aportes mensais, metas, VPL e TIR), financiamentos (Price, com entrada, saldo devedor, SAC) taxas e inflação (taxa equivalente, ganho real e deflação), descontos de títulos (comercial e racional) e depreciação e payback. As questões que caem no Exame de Suficiência têm o selo CRC com o item do edital, e o filtro "Só CRC" treina apenas elas. Cada resposta mostra a resolução na 12C, a comparação com a calculadora comum e o motivo de cada alternativa errada.

## Feita para aprender
- **🎯 Guiado:** escolha o que quer calcular (parcela, rendimento, juros embutidos, desconto, datas) e siga as instruções; as teclas certas piscam. Nos roteiros de juros compostos, o primeiro passo pergunta se a taxa é ao mês ou ao ano, e o resultado sai em meses ou anos conforme a escolha.
- **💡 O que faz?:** toque em qualquer tecla para ver, em português, o que ela e suas funções f e g fazem.
- **👉 Próximo passo:** embaixo da fita, uma linha sugere o que fazer em seguida ("escolha a conta", "falta descobrir: aperte PMT ou FV") e acende de leve as teclas certas. Também avisa antes do erro mais comum: PV e FV com o mesmo sinal (falta o CHS).
- **♿ Acessibilidade:** no menu Ajuda, 🔠 Letra grande e 🌓 Alto contraste; com o VoiceOver/TalkBack ligado, o resultado de cada conta é lido em voz alta.
- **🧾 Fita de teclas (padrão):** a faixa embaixo do visor mostra as teclas apertadas, com os números agrupados, o nome das funções e o resultado no fim (ex.: `2` `ENTER` `6` `+` → 8,00).
- **💬 Dicas (opcional):** uma linha embaixo do visor explica cada ação ("Guardou 1.000,00 em Valor hoje (PV)") e traduz os códigos de erro. O botão da faixa, no menu Ajuda, alterna entre fita, dicas e faixa desligada.
- **Destaque f / g:** ao apertar f ou g, só as funções daquela cor ficam acesas.
- **📊 Pilha:** mostra n, i, PV, PMT e FV com nomes em português e um botão para zerar o financeiro.
- **Toque no visor** para copiar o número.

## 🧮 Calculadora comum
O mesmo app tem também uma calculadora comum, para o dia a dia, em página separada (`comum.html`). O botão 🔀 Trocar alterna entre as calculadoras, e o atalho do celular abre sempre a última usada. A comum faz as contas na ordem certa (× e ÷ antes de + e −), calcula porcentagem como nas calculadoras de celular (200 + 10% = 220), guarda o histórico das últimas contas e copia o resultado com um toque no visor. Para apagar o último dígito, deslize o dedo no visor ou use ⌫.

## 🔁 Conversor
Terceira calculadora do app, em página separada (`conversor.html`): moedas (real, dólar, euro, libra, peso argentino, iene, yuan e bitcoin), comprimento, peso (com arroba de 15 kg), temperatura, área (com alqueire goiano e paulista), tempo (mostra também em dias, horas e minutos) e velocidade (km/h, m/s, mph, nós e pés por segundo). O resultado aparece enquanto você digita, ⇅ inverte as unidades e a lista mostra o valor em todas as outras unidades. As cotações vêm da AwesomeAPI (gratuita, sem cadastro); sem internet, ele usa a última cotação guardada e avisa. As medidas funcionam 100% offline.

O botão **🔀 Trocar**, no topo de cada calculadora, abre um mini menu para ir para a Financeira 12C, a Comum ou o Conversor.

## 📴 Funciona sem internet
Depois de aberto uma vez com internet, o app guarda uma cópia no aparelho (arquivo `sw.js`) e passa a abrir sem rede: as duas calculadoras, o Praticar, o Guiado e a ajuda. Quando há internet, a versão nova é baixada em segundo plano e aparece na próxima vez que o app for aberto.

## Como instalar no iPhone
1. Abra o link no **Safari**.
2. Toque em **Compartilhar** → **Adicionar à Tela de Início**.
3. Pronto: ela abre em tela cheia, como um app.

Dica: o botão **↻ Girar** deixa a calculadora deitada mesmo com a rotação do iPhone travada.

---
Feito por **HAlexandre** · [LinkedIn](https://www.linkedin.com/in/herbert-lemos/)

Projeto independente, inspirado na calculadora financeira 12C, sem vínculo com a HP.
