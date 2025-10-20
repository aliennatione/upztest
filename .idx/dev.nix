{ pkgs, ... }: {
  # Nix channel to use.
  channel = "stable-24.05";

  # Packages to install.
  packages = [
    pkgs.nodejs_20 # For Node.js and npm
  ];

  # Environment variables.
  env = {};

  idx = {
    # VS Code extensions.
    extensions = [
      "dbaeumer.vscode-eslint", # ESLint for code quality
      "esbenp.prettier-vscode", # Prettier for code formatting
      "google.gemini-cli-vscode-ide-companion"
    ];

    # Workspace lifecycle hooks.
    workspace = {
      # Runs when a workspace is first created.
      onCreate = {
        # Create a new Vite React TS project and install dependencies
        init = "npm create vite@latest . -- --template react-ts && npm install";
      };
      # Runs when the workspace is (re)started.
      onStart = {
        # Start the development server.
        dev-server = "npm run dev";
      };
    };

    # Web preview configuration.
    previews = {
      enable = true;
      previews = {
        web = {
          command = ["npm" "run" "dev" "--" "--port" "$PORT"];
          manager = "web";
        };
      };
    };
  };
}
