
==========================================================
SIG-BILLAR | CONFIGURACION CRITICA SQL SERVER
==========================================================

Para que el software funcione con su base de datos REAL:

1. Abra SQL Server Management Studio (SSMS).
2. Conectese a su instancia (Ej: ANGELESJIMENEZ\SQLEXPRESS).
3. Asegurese de que el usuario 'sa' este habilitado y tenga la contraseña:
   TuPasswordSeguro123

   (Si desea cambiarla, debe editar la linea 46 del archivo 'server.js').

4. En SQL Server Configuration Manager:
   - Habilite el protocolo TCP/IP.
   - En la pestaña IP Addresses, asegurese de que el puerto sea 1433.

5. Reinicie el servicio de SQL Server.

==========================================================
SOPORTE TECNICO: Módulo SIG-AI Sigma
==========================================================
