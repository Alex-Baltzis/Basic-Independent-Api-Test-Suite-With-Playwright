import pino from 'pino';

const isCi = () => process.env.CI?.toLowerCase() === 'true';
const logLevel = isCi() ? 'silent' : 'debug';

const logger = pino({
  level: logLevel,
  transport: {
    target: 'pino-pretty',
    options: {
      colorize: true,
      translateTime: 'SYS:dd-mm-yyyy HH:MM:ss',
      ignore: 'pid,hostname',
    }
  }
});
export default logger;