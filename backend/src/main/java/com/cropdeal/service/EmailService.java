package com.cropdeal.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

/**
 * Sends transactional emails (welcome on register, notification on login).
 * Disabled by default: no SMTP credentials are configured. To enable, fill in
 * the spring.mail block in application.yml and set app.mail.enabled=true.
 */
@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final boolean enabled;
    private final ObjectProvider<JavaMailSender> mailSenderProvider;

    public EmailService(@Value("${app.mail.enabled}") boolean enabled,
                        ObjectProvider<JavaMailSender> mailSenderProvider) {
        this.enabled = enabled;
        this.mailSenderProvider = mailSenderProvider;
    }

    public void send(String to, String subject, String htmlBody) {
        if (!enabled) {
            log.info("Email disabled — skipped sending '{}' to {}", subject, to);
            return;
        }
        JavaMailSender sender = mailSenderProvider.getIfAvailable();
        if (sender == null) {
            log.warn("app.mail.enabled=true but spring.mail is not configured — skipping email to {}", to);
            return;
        }
        try {
            var message = sender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, "UTF-8");
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true);
            sender.send(message);
        } catch (Exception e) {
            log.error("Failed to send email to {}", to, e);
        }
    }
}
