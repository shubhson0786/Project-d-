import React from 'react';
import { Link } from 'react-router-dom';
import Openaccount from '../OpenAccount';

const features = [
  ['/Media/stashflow-products.png', 'Watchlist and order ticket', 'Follow a list of stocks with simulated prices and see other users’ open listings. Buy or sell whole shares from the watchlist or straight from your holdings.'],
  ['/Media/stashflow-ecosystem.png', 'Holdings and profit or loss', 'See every position with its average cost, current value and gain or loss. The summary adds up your cash, invested amount and realised profit, and refreshes as you trade.'],
  ['/Media/stashflow-learning.png', 'Orders and virtual funds', 'Review open, filled and cancelled orders, and cancel the ones still waiting. Add or withdraw virtual cash whenever you want to reset your practice budget.'],
];

export default function ProductPage() {
  return <main className="home-page">
    <section className="page-intro site-width">
      <p className="section-label"><span /> THE PLATFORM</p>
      <h1>One workspace for<br />every practice trade.</h1>
      <p className="page-lede">The Stashflow dashboard brings your watchlist, orders, holdings and funds together, so you can follow each idea from the first order to the final result.</p>
    </section>
    {features.map(([image, title, description], index) => <section className={`feature-row site-width${index % 2 ? ' is-reversed' : ''}`} key={title}>
      <img src={image} alt="" className="section-art" />
      <div><p className="section-label">{String(index + 1).padStart(2, '0')}</p><h2>{title}</h2><p>{description}</p></div>
    </section>)}
    <section className="practice-note site-width"><span className="note-symbol" aria-hidden="true">↗</span><div><p className="section-label">SIMULATED BY DESIGN</p><h2>Real decisions. Virtual money.</h2><p>Prices are sample data and orders never reach an exchange. Use Stashflow to learn the process, not to predict real-world returns.</p></div><Link className="text-link" to="/pricing">What is simulated ↗</Link></section>
    <Openaccount />
  </main>;
}
