import React from 'react';
import { Link } from 'react-router-dom';

const topics = [
  ['Getting started', [
    ['How do I create an account?', <>Go to <Link to="/signup">Sign up</Link>, enter your name, email and a password of at least 8 characters, and you will be taken to your dashboard.</>],
    ['Is Stashflow a real broker?', 'No. Stashflow is a paper-trading project for learning. Funds, prices and trades are simulated, and no order ever reaches a stock exchange.'],
    ['Does it cost anything?', <>No. There are no fees of any kind. See <Link to="/pricing">Pricing</Link> for what is and is not simulated.</>],
  ]],
  ['Funds', [
    ['How do I add money to practise with?', 'Open Funds in the dashboard and add virtual cash, from ₹1 up to ₹5,00,000 per deposit. New accounts start with zero cash.'],
    ['Can I withdraw my balance?', 'You can withdraw available virtual cash to lower your practice budget, but it is never paid out to a bank. Cash tied up in shares has to be recovered by selling first.'],
  ]],
  ['Trading', [
    ['Why is my buy order still open?', 'A buy is first matched against shares other users have listed for sale, and any remainder fills from demo inventory. If it cannot fill straight away it stays open until it can, and you can cancel it from Orders.'],
    ['Which order types are supported?', 'Whole-share market orders only. Limit orders, short selling, leverage and intraday settlement are not modelled.'],
    ['Where do the prices come from?', 'Prices are generated sample data, not a live or historical exchange feed.'],
  ]],
  ['Your account', [
    ['I forgot my password.', <>Choose <Link to="/signup?mode=login">Log in</Link>, then “Forgot password?”. If email delivery of reset codes is not available on this site yet, the page will tell you so.</>],
    ['Can I change my email address?', 'Not yet. You can edit your name, phone, city, occupation and bio from your profile, but the email you registered with stays fixed.'],
  ]],
];

export default function Supportpage() {
  return <main className="home-page">
    <section className="page-intro site-width">
      <p className="section-label"><span /> HELP & SUPPORT</p>
      <h1>Answers to common<br />questions.</h1>
      <p className="page-lede">Everything you need to know about using Stashflow, from your first deposit to your first sale.</p>
    </section>
    <section className="faq-groups site-width">
      {topics.map(([topic, questions]) => <div key={topic}><h2>{topic}</h2>{questions.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>)}
    </section>
  </main>;
}
