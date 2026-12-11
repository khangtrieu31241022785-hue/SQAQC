import { createLogger, defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const customLogger = createLogger();
const defaultLoggerError = customLogger.error.bind(customLogger);
customLogger.error = (msg, options) => {
  if (msg.includes('http proxy error:')) return;
  defaultLoggerError(msg, options);
};

export default defineConfig({
  customLogger,
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        configure: (proxy) => {
          proxy.on('error', (_err, _req, res) => {
            if ('writeHead' in res && !res.headersSent) {
              res.writeHead(503, {
                'Content-Type': 'application/json; charset=utf-8',
              });
              res.end(
                JSON.stringify({
                  message:
                    'Không thể kết nối Backend Spring Boot (http://localhost:8080). Hãy đảm bảo máy chủ backend đang chạy.',
                })
              );
            }
          });
        },
      },
    },
  },
});
