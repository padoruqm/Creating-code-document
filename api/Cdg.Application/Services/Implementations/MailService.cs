using Microsoft.Extensions.Configuration;
using System.Net;
using System.Net.Mail;
using System.Text;

namespace Cdg.Application.Services.Implementations
{
    public static class MailService
    {
        public static async Task<bool> SendMail(IConfiguration config, string mailTo, string subject, string content)
        {
            try
            {
                string smtp = config["EmailSettings:SmtpServer"];
                string from = config["EmailSettings:SenderEmail"];
                string pass = config["EmailSettings:SmtpPassword"];
                string senderName = config["EmailSettings:SenderName"];
                int port = Convert.ToInt32(config["EmailSettings:SmtpPort"]);

                using var client = new SmtpClient(smtp);
                client.Port = port;
                client.Credentials = new NetworkCredential(from, pass);
                client.EnableSsl = true;

                var message = new MailMessage();
                message.From = new MailAddress(from, senderName);
                message.To.Add(mailTo);
                message.Subject = subject;
                message.Body = content;
                message.BodyEncoding = Encoding.UTF8;
                message.SubjectEncoding = Encoding.UTF8;
                message.IsBodyHtml = true;
                message.ReplyToList.Add(new MailAddress(from));
                message.Sender = new MailAddress(from, senderName);

                await client.SendMailAsync(message);
                return true;
            }
            catch (Exception)
            {
                return false;
            }
        }
    }
}
