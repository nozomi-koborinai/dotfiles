# TerraDart articles

- Show every TerraDart operation with the `terradart` CLI, such as `terradart synth`, `plan`, `apply`, `outputs`, and `destroy`. Don't show `dart run`.
- Leave out check-only steps: `dart analyze`, `flutter analyze`, and a local `docker build` run only to check the build. A build the reader needs, such as building an image to push, stays.
- Leave out `cd` commands and explanations of moving between directories. In Zenn, show the directory with the code block label described in [`zenn.md`](zenn.md).
- Start from the scaffolding `terradart init` generates, such as `Env`, and change values there rather than adding parallel constants. Leave out which generated lines to edit when the reader doesn't need them.
- When the demo verifies one environment, say in one sentence that another environment created with `--env` deploys the same way.
- Keep TerraDart code inline. Collapse code that isn't about TerraDart, such as a Dockerfile, the API server, the Flutter UI, and full `pubspec.yaml` files.
- Check commands and flags against the [official CLI guide](https://terradart.dev/docs/cli/) for the version the article pins.
- Link the [official docs](https://terradart.dev/docs/) for details and the [GitHub repository](https://github.com/nozomi-koborinai/terradart) as the closing link.
