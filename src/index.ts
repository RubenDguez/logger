import winston from "winston";
import path from "node:path";
import { DateTime } from "luxon";
import dotenv from "dotenv";

dotenv.config({ quiet: true, override: true });

type loglevel = "info" | "warn" | "error";

const getLogLevel = () => {
  const supported: Array<loglevel> = ["info", "warn", "error"];
  const defLogLevel: loglevel = "error";
  const envLogLevel = <loglevel>process.env.LOG_LEVEL;

  if (!envLogLevel) return defLogLevel;
  if (!supported.includes(envLogLevel)) return defLogLevel;
  return envLogLevel;
};

const getOutFile = () => {
  const defOutFile = path.join(process.cwd(), "log", "out.log");
  const envOutFile = process.env.OUT_FILE;

  if (!envOutFile) return defOutFile;

  const fileName = envOutFile.match(/[a-zA-Z0-9]*/gm)!.join('');
  return path.join(process.cwd(), 'log', fileName + '.log');
};

export default function logger(lbl: string) {
  const logLevel = getLogLevel();
  const outFile = getOutFile();

  const { combine, timestamp, label, printf } = winston.format;

  const toLocalTime = (timeStr: string) => {
    return DateTime.fromISO(timeStr).setLocale("en-US");
  };

  const fmt = printf(({ level, message, label, timestamp, ms }) => {
    return `${toLocalTime(
      timestamp as string
    )} [${label}] ${level}${" ".repeat(6 - level.length)}: ${message}`;
  });

  return winston.createLogger({
    format: combine(
      label({ label: lbl.toUpperCase().replace(/\s/gm, "-") }),
      timestamp(),
      fmt
    ),
    transports: [
      new winston.transports.Console({ level: logLevel }),
      new winston.transports.File({ filename: outFile, level: logLevel }),
    ],
  });
}
