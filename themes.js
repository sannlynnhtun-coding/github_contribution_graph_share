// Shared by the browser and social preview renderer.
(function (root) {
  const themes = {
        github: {
          name: 'GitHub',
          bg: '#0d1117',
          border: '#30363d',
          text: '#c9d1d9',
          muted: '#8b949e',
          levels: ['#161b22', '#0e4429', '#006d32', '#26a641', '#39d353']
        },
        dracula: {
          name: 'Dracula',
          bg: '#282a36',
          border: '#44475a',
          text: '#f8f8f2',
          muted: '#9ea7c2',
          levels: ['#343746', '#4d3b66', '#7b4fa0', '#bd93f9', '#ff79c6']
        },
        tokyo: {
          name: 'Tokyo Night',
          bg: '#1a1b26',
          border: '#2f3549',
          text: '#c0caf5',
          muted: '#787c99',
          levels: ['#24283b', '#274060', '#3d59a1', '#7aa2f7', '#bb9af7']
        },
        nord: {
          name: 'Nord',
          bg: '#2e3440',
          border: '#434c5e',
          text: '#eceff4',
          muted: '#9aa5b8',
          levels: ['#3b4252', '#4c566a', '#5e81ac', '#81a1c1', '#88c0d0']
        },
        gruvbox: {
          name: 'Gruvbox',
          bg: '#282828',
          border: '#504945',
          text: '#ebdbb2',
          muted: '#a89984',
          levels: ['#3c3836', '#665c20', '#98971a', '#b8bb26', '#fabd2f']
        },
        halloween: {
          name: 'Halloween',
          bg: '#0d1117',
          border: '#30363d',
          text: '#c9d1d9',
          muted: '#8b949e',
          levels: ['#161b22', '#631c03', '#bd561d', '#fa7a18', '#fddf68']
        },
        winter: {
          name: 'Winter',
          bg: '#0d1117',
          border: '#30363d',
          text: '#c9d1d9',
          muted: '#8b949e',
          levels: ['#161b22', '#0a3069', '#0969da', '#54aeff', '#b6e3ff']
        }
      };
  if (typeof module === 'object') module.exports = themes;
  else root.CONTRIBUTION_THEMES = themes;
})(typeof window === 'object' ? window : globalThis);
