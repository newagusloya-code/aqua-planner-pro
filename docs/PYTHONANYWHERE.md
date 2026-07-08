# Despliegue en PythonAnywhere

Esta app es React/TanStack Start y guarda los datos en `localStorage`. Para PythonAnywhere se despliega como sitio estatico servido por WSGI.

## Build

En tu maquina o en una consola Bash de PythonAnywhere:

```bash
npm install
npm run build:pythonanywhere
```

El build queda en:

```text
.output/public
```

## Configuracion Web App

1. Crea una Web app manual en PythonAnywhere.
2. Selecciona WSGI/Python.
3. En el archivo WSGI de PythonAnywhere, importa la app de este repo:

```python
import sys
from pathlib import Path

project = Path("/home/TU_USUARIO/aqua-planner-pro")
sys.path.insert(0, str(project))

from pythonanywhere_wsgi import application
```

4. En la seccion Static files de PythonAnywhere agrega:

```text
URL: /assets/
Directory: /home/TU_USUARIO/aqua-planner-pro/.output/public/assets/
```

5. Recarga la Web app.

## Prueba rapida

Abre estas rutas despues de recargar:

```text
/
/planeador
/sesiones
```

Si una ruta profunda como `/ejercicio/<id>` se abre directo, WSGI devuelve `index.html` y React resuelve la ruta en el navegador.
