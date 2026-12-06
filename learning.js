'use strict';

function coinRow(total, removed, label) {
  return `<div class="coin-strip" role="img" aria-label="${label}">${Array.from({length:total},(_,index)=>
    `<i class="${index>=total-removed?'coin-spent':''}" aria-hidden="true"></i>`).join('')}</div>`;
}

const discountToken = 1000;
const discountTokenCount = panelOriginal / discountToken;

function discountCounter(removed) {
  return `<div><span>Fichas retiradas</span><strong>${removed} de ${discountTokenCount}</strong></div>
    <div><span>Desconto</span><strong>${money(discountToken*removed)}</strong></div>
    <div><span>Preço do painel</span><strong>${money(panelOriginal-discountToken*removed)}</strong></div>`;
}

function printShop(solved) {
  const removed=solved ? discount/discountToken : 0;
  return `<section class="print-shop" data-print-shop>
    <header><span class="print-shop-light" aria-hidden="true"></span><h3>Balcão da gráfica</h3><span>DESCONTO DE 15%</span></header>
    <div class="print-shop-body">
      <p id="coin-help">Cada ficha vale <strong>${money(discountToken)}</strong>, o mesmo que <strong>5%</strong> do preço original. Retire as fichas correspondentes a 15% e confira. Toque de novo para devolver.</p>
      <p class="note coin-keys">No teclado, use as setas para escolher uma ficha e Enter ou Espaço para mover.</p>
      <div class="print-coins" role="group" aria-label="Fichas do painel" aria-describedby="coin-help">${Array.from({length:discountTokenCount},(_,index)=>
        `<button type="button" data-discount-token="${index}" aria-label="Ficha ${index+1}, 10 reais" aria-pressed="${index<removed}" tabindex="${index===0?0:-1}"><span aria-hidden="true">10</span></button>`).join('')}</div>
      <div class="print-totals" data-discount-counter aria-live="polite" aria-atomic="true">${discountCounter(removed)}</div>
      <div class="actions"><button type="button" class="btn primary" data-check-tokens>Conferir desconto</button></div>
      <p class="feedback" data-token-feedback role="status"></p>
      <details class="print-hint"><summary>Pedir uma dica a Lia</summary>
        ${converse(['Lia','Comece com 5% em uma ficha. Duas fichas dão 10%. Quantas fichas você precisa para chegar a 15%?'])}
      </details>
    </div>
  </section>`;
}

function updatePrintShop(shop) {
  const removed=shop.querySelectorAll('[data-discount-token][aria-pressed="true"]').length;
  shop.querySelector('[data-discount-counter]').innerHTML=discountCounter(removed);
  return removed;
}

function subtractionDemo(left) {
  if(left) return `<div class="equation">(8 − 4) − 2 = 2</div><div class="equation-steps">
    <div><strong>1. Comece com 8 e tire 4</strong>${coinRow(8,4,'Quatro fichas restam das oito iniciais')}<p>Sobram 4.</p></div>
    <div><strong>2. Agora tire mais 2</strong>${coinRow(4,2,'Duas fichas restam das quatro')}<p>Sobram 2.</p></div></div>`;
  return `<div class="equation">8 − (4 − 2) = 6</div><div class="equation-steps">
    <div><strong>1. De um grupo de 4, tire 2</strong>${coinRow(4,2,'Duas fichas restam num grupo separado de quatro')}<p>O grupo fica com 2.</p></div>
    <div><strong>2. Tire esse grupo de 8</strong>${coinRow(8,2,'Seis fichas restam das oito iniciais')}<p>Sobram 6.</p></div></div>`;
}

function installmentComparison(month) {
  const {simple,compound}=interest[month];
  const previous=interest[Math.max(0,month-1)];
  const explanation = month===0 ? 'Os dois começam no mesmo valor. Os juros entram a partir do primeiro mês.' :
    month===1 ? 'No primeiro mês, os dois acrescentam R$ 9,00. A diferença começa no segundo mês.' :
    `Neste mês, o simples acrescentou ${money(simple-previous.simple)}. O composto acrescentou ${money(compound-previous.compound)} porque os juros também incidem sobre os juros anteriores.`;
  return `<div class="interest-cards">${[['Simples',simple],['Compostos',compound]].map(([type,value])=>{
    const added=value-principal;
    const scale=interest[3].compound;
    const capitalWidth=principal/scale*100;
    return `<div class="interest-card"><span>Juros ${type.toLowerCase()}</span><strong>${money(value)}</strong>
      <div class="interest-track" aria-hidden="true"><i style="width:${capitalWidth}%"></i><i style="width:${added/scale*100}%"></i></div>
      <p>${money(principal)} do kit + ${money(added)} de juros</p></div>`;
  }).join('')}</div><p class="interest-explanation">${explanation}</p>`;
}

function interestExplorer() {
  return `<div class="interest-lab" data-interest-lab><h3>Veja a conta mudar</h3><p>Toque em um mês para ver quanto a equipe pagaria naquele momento.</p>
   <div class="map-tabs" role="group" aria-label="Mês da comparação">${months.map(month=>
     `<button class="pill" type="button" data-interest-month="${month}" aria-pressed="${month===0}">${month===0?'Início':'Mês '+month}</button>`).join('')}</div>
   <div data-interest-result aria-live="polite">${installmentComparison(0)}</div></div>`;
}

const reasonExamples = {
  simple:'Escolhi o kit porque ele já vem com fichas e suportes. Entre as duas formas de pagar depois, os juros simples custam menos.',
  compound:'Escolhi o kit porque ele já vem com fichas e suportes. A equipe consegue cobrir o valor, mas essa forma de pagar custa R$ 1,37 a mais que a proposta simples.',
  school:'Escolhi usar materiais da escola porque as fichas em cartolina já atendem à mostra e custam menos que o kit.'
};
