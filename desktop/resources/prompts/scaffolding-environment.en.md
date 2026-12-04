Check which of these tools are installed on this PC, for a scaffold that is built in this folder:

{tools}

For each tool, run the command that prints its version (for example `node --version`, `java -version`, `mvn -v`, `docker --version`). Use the shell only to read versions: do not install, update or change anything.

End your answer with one JSON array, one entry per tool, with the tool name exactly as listed and the version you found, or null when the tool is not installed:

```json
[{ "tool": "node", "installed": "20.11.1" }, { "tool": "docker", "installed": null }]
```
