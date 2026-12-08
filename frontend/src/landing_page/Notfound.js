import React from 'react';
import { Link } from 'react-router-dom';
export default function Notfound() {
  return <main className="home-page">
    <section className="page-intro site-width">
      <p className="section-label"><span /> 404</p>
      <h1>Page not found.</h1>
      <p className="page-lede">The page you are looking for does not exist or has moved.</p>
      <Link className="primary-link" to="/">Back to home <span aria-hidden="true">↗</span></Link>
    </section>
  </main>;
}
