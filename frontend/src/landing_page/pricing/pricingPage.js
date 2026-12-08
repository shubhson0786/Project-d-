import React from 'react';
import Openaccount from '../OpenAccount';

const plans = [
  ['₹0', 'To sign up', 'Create an account with just your name and email. There is no subscription and no paperwork.'],
  ['₹0', 'Per trade', 'Paper trades carry no brokerage, taxes or exchange fees, so you can practise as often as you like.'],
  ['₹0', 'Real money needed', 'Add virtual funds from the dashboard, from ₹1 up to ₹5,00,000 per deposit. Nothing is charged to you.'],
];
const modelled = [
  'Whole-share market orders, filled against other users’ listings or demo inventory',
  'Virtual cash, holdings, cost basis and realised profit or loss',
  'Open, partly filled and cancelled orders',
  'Deposits and withdrawals of virtual funds',
];
const notModelled = [
  'Brokerage, taxes, dividends or corporate actions',
  'Short selling, leverage, intraday settlement or limit orders',
  'Live exchange prices — quotes are sample data',
  'Bank payouts — virtual funds cannot be withdrawn as real money',
];

export default function Pricingpage() {
  return <main className="home-page">
    <section className="page-intro site-width">
      <p className="section-label"><span /> PRICING</p>
      <h1>Free to use.<br />Nothing real at stake.</h1>
      <p className="page-lede">Stashflow is a paper-trading project for learning. There are no plans to choose and no charges, because no real money ever changes hands.</p>
    </section>
    <section className="price-grid site-width">
      {plans.map(([price, label, description]) => <article key={label}><div className="price-figure">{price}</div><h2>{label}</h2><p>{description}</p></article>)}
    </section>
    <section className="scope-grid site-width">
      <div><p className="section-label">WHAT IS SIMULATED</p><ul>{modelled.map(item => <li key={item}>{item}</li>)}</ul></div>
      <div><p className="section-label">WHAT IS NOT</p><ul>{notModelled.map(item => <li key={item}>{item}</li>)}</ul></div>
    </section>
    <Openaccount />
  </main>;
}
