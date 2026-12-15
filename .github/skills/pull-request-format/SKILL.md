---
name: pull-request-format
description: Use when creating or updating pull requests for this repository. Draft descriptions in Spanish using the project's PR structure and report only verified impact and validation.
---

# Formato de pull requests

Redacta el título y la descripción en español, excepto la etiqueta Conventional Commits cuando se use en el título. Adapta el contenido al cambio real; no reutilices detalles funcionales del ejemplo si no corresponden.

Usa esta estructura en el cuerpo del PR:

## Título

<Resumen breve y fiel del cambio>

---

## Contexto

<Problema o necesidad que motivó el cambio>

---

## Cambios realizados

- <Cambio concreto y verificable>

---

## Impacto técnico

| Pregunta | Respuesta |
| :--- | :--- |
| ¿Afecta base de datos? | Sí/No, con detalle breve |
| ¿Requiere migración? | Sí/No |
| ¿Rompe compatibilidad? | Sí/No, con detalle breve |

**Módulos impactados:** <archivos o áreas principales>

---

## Checklist

- [ ] Probado localmente
- [ ] Cumple estándares de commits
- [ ] Sin errores de lint
- [ ] No contiene logs temporales
- [ ] Documentación actualizada (si aplica)

Marca cada elemento solo cuando esté verificado. Si no aplica, indícalo expresamente en vez de afirmar que se realizó. No declares pruebas manuales, compilaciones, lint ni cambios de documentación que no se hayan confirmado.
