import dotenv from 'dotenv'
import { Sequelize } from 'sequelize'
dotenv.config()

// Accept SERVER as either a host or `host\\instance`. Connect on a fixed TCP port
// so the client does not need SQL Server Browser to resolve a named instance.
const server = (process.env.SERVER || '').split('\\', 1)[0]

const sequelize = new Sequelize(
    process.env.DATABASE, // nombre de la base de datos
    process.env.USER,     // usuario de SQL Server
    process.env.PASSWORD, // contraseña
    {
        host: server, // nombre del equipo o servidor SQL
        port: Number(process.env.DB_PORT || 1433),
        dialect: 'mssql',
        logging: false,
        dialectOptions: {
            options: {
                encrypt: false,
                trustServerCertificate: true
            }
        }
    }
)

export default sequelize
