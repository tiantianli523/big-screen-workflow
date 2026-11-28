declare module '*.png' { const url: string; export default url; }
declare module '*.svg' { const url: string; export default url; }
declare module '*.woff' { const url: string; export default url; }
declare module '*.woff2' { const url: string; export default url; }
declare module '*.ttf' { const url: string; export default url; }
declare module '*.otf' { const url: string; export default url; }
declare module '*.jpg' { const url: string; export default url; }
declare module '*.module.css' {
  const classes: { readonly [key: string]: string };
  export default classes;
}
