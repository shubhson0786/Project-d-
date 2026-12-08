import React from 'react';
import { Link } from 'react-router-dom';
import Openaccount from '../OpenAccount';

const principles = [
  ['01', 'Practice before you risk anything', 'Every rupee, price and trade in Stashflow is simulated. You can make mistakes, see what happens, and try again without losing real money.'],
  ['02', 'Show the whole picture', 'Cash, holdings, orders and profit or loss sit side by side, so you can see how each decision changes your account.'],
  ['03', 'Be honest about what it is', 'Stashflow is an educational project, not a broker. Orders never reach an exchange, and prices are sample data rather than a live feed.'],
];

export default function Aboutpage() {
  return <main className="home-page">
    <section className="page-intro site-width">
      <p className="section-label"><span /> ABOUT STASHFLOW</p>
      <h1>A practice space for people<br />learning the market.</h1>
      <p className="page-lede">Stashflow started with one goal: remove the clutter that keeps people from making confident financial decisions. It is a paper-trading workspace where you can build a portfolio with virtual money and learn how trading works before you put real savings on the line.</p>
    </section>
    <section className="workflow-section site-width">
      <div className="section-heading-home"><p className="section-label">WHAT WE BELIEVE</p><h2>Learning works best<br />when it is safe to fail.</h2><p>Our name reflects a simple idea: your savings should move with purpose, not sit behind jargon and friction.</p></div>
      <div className="workflow-list">
        {principles.map(([number, title, description]) => <article key={number}><span>{number}</span><div><h3>{title}</h3><p>{description}</p></div></article>)}
      </div>
    </section>
    <section className="founder-section site-width">
      <img src="/Media/stashflow-founder.png" alt="Aarohi Mehta, founder of Stashflow" className="founder-portrait" />
      <div>
        <p className="section-label">THE PEOPLE BEHIND IT</p>
        <h2>Aarohi Mehta</h2>
        <p className="founder-role">Founder</p>
        <p>Aarohi started Stashflow to make investing feel less intimidating and more intentional. Her aim is a transparent space where people can get a clear view of how money moves through a portfolio.</p>
        <p>She cares about financial education and more inclusive financial tools. Outside work, Aarohi enjoys design, long walks and mentoring early-stage founders.</p>
        <Link className="text-link" to="/products">See what you can do in Stashflow ↗</Link>
      </div>
    </section>
    <Openaccount />
  </main>;
}
