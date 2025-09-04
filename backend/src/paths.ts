import path from 'path';

const projectRoot = process.cwd();

export const publicDir = path.join(projectRoot, 'public');
export const usersFilePath = path.join(projectRoot, 'scripts', 'users.json');