document.addEventListener('DOMContentLoaded', () => {
    const imagenPrincipal = document.getElementById('imagen-principal');
    const miniaturas = document.querySelectorAll('.miniatura');
  
    if (!imagenPrincipal || miniaturas.length === 0) return;
  
    miniaturas.forEach((miniatura) => {
      miniatura.addEventListener('click', () => {
        imagenPrincipal.src = miniatura.src;
  
        miniaturas.forEach((m) => m.classList.remove('activa'));
        miniatura.classList.add('activa');
      });
    });
  });