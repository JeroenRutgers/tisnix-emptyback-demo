// pages/_app.js
import "../public/styles.css"; // laad onze globale stijl

export default function App({ Component, pageProps }) {
  return <Component {...pageProps} />;
}
