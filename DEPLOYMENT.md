# MEEDO Market System - Production Deployment Guide

## ✅ Completed Tasks

- [x] Fixed frontend build errors (syntax issues in React components)
- [x] Set up proper production environment variables
- [x] Set up production caching and optimization

## 🚀 Pre-Deployment Checklist

### 1. Environment Configuration

Your `.env` file is now configured for production with:

- `APP_ENV=production`
- `APP_DEBUG=false`
- Redis caching enabled
- Production mail settings (needs your actual SMTP credentials)

### 2. Database Setup

Before deployment, ensure:

```bash
# Update these values in your .env file
DB_HOST=your-production-db-host
DB_DATABASE=meedo_market_system_db
DB_USERNAME=your-db-username
DB_PASSWORD=your-db-password

# Run migrations
php artisan migrate --force
```

### 3. File Storage

Set up production file storage:

```bash
# Create symbolic links
php artisan storage:link

# For production, consider using S3 or similar:
# FILESYSTEM_DISK=s3
# AWS_ACCESS_KEY_ID=your-key
# AWS_SECRET_ACCESS_KEY=your-secret
# AWS_BUCKET=your-bucket
```

### 4. Queue System

Configure queue workers:

```bash
# Install supervisor to manage queue workers
# Add this to your supervisor config:
# [program:laravel-worker]
# process_name=%(program_name)s_%(process_num)02d
# command=php /path/to/your/project/artisan queue:work --sleep=3 --tries=3 --max-time=3600
# autostart=true
# autorestart=true
```

### 5. SSL & Security

- Install SSL certificate (Let's Encrypt recommended)
- Configure web server (Nginx/Apache) for HTTPS
- Set up firewall rules
- Configure CSP headers if needed

### 6. Monitoring & Logging

```bash
# Set up log rotation
# Monitor application logs: tail -f storage/logs/laravel.log

# Consider using Laravel Pail for real-time logs
php artisan pail --timeout=0
```

## 🛠️ Deployment Commands

### Zero Downtime Deployment

```bash
# Put app in maintenance mode
php artisan down

# Clear caches
php artisan cache:clear
php artisan config:clear
php artisan route:clear
php artisan view:clear

# Install dependencies
composer install --no-dev --optimize-autoloader
npm ci && npm run build

# Run migrations
php artisan migrate --force

# Cache for production
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Bring app back online
php artisan up
```

### Post-Deployment Verification

```bash
# Check application status
php artisan about

# Test database connection
php artisan db:show

# Verify routes
php artisan route:list

# Check queue status
php artisan queue:monitor
```

## 📋 Production Requirements

### Server Requirements

- PHP 8.3+
- MySQL 8.0+ or MariaDB 10.3+
- Redis 6.0+
- Node.js 18+
- Nginx or Apache
- SSL Certificate

### PHP Extensions Required

- php-fpm
- php-mysql
- php-redis
- php-zip
- php-gd
- php-curl
- php-bcmath
- php-xml
- php-mbstring

### Web Server Configuration

#### Nginx Example

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;
    root /path/to/your/project/public;
    index index.php;

    ssl_certificate /path/to/certificate.crt;
    ssl_certificate_key /path/to/private.key;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.3-fpm.sock;
        fastcgi_index index.php;
        include fastcgi_params;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
    }
}
```

## 🔧 Environment Variables to Update

Replace these placeholder values in your `.env`:

```bash
# Domain
APP_URL=https://your-actual-domain.com

# Database
DB_HOST=your-db-host
DB_USERNAME=your-db-user
DB_PASSWORD=your-db-password

# Mail
MAIL_HOST=your-smtp-server.com
MAIL_USERNAME=your-email@domain.com
MAIL_PASSWORD=your-email-password
MAIL_FROM_ADDRESS="noreply@your-domain.com"

# Redis (if different host)
REDIS_HOST=your-redis-host
REDIS_PASSWORD=your-redis-password

# AWS S3 (if using cloud storage)
AWS_ACCESS_KEY_ID=your-aws-key
AWS_SECRET_ACCESS_KEY=your-aws-secret
AWS_BUCKET=your-s3-bucket
```

## 🚨 Critical Security Notes

1. **Never commit your .env file** to version control
2. **Use strong, unique passwords** for database and services
3. **Enable HTTPS** with a valid SSL certificate
4. **Regularly update dependencies** with `composer update` and `npm update`
5. **Set up regular backups** using `php artisan backup:run`
6. **Monitor logs** for suspicious activity
7. **Limit file uploads** and validate all user inputs

## 📊 Monitoring & Maintenance

### Daily Tasks

- Check application logs
- Monitor disk space
- Verify queue workers are running

### Weekly Tasks

- Run security updates
- Check backup integrity
- Monitor performance metrics

### Monthly Tasks

- Update dependencies
- Review security advisories
- Optimize database performance

## 🆘 Troubleshooting

### Common Issues

1. **500 errors**: Check `storage/logs/laravel.log`
2. **Queue not processing**: Verify Redis connection and queue workers
3. **File upload issues**: Check `storage:link` and permissions
4. **Slow performance**: Clear caches, check database queries

### Emergency Commands

```bash
# Clear all caches
php artisan optimize:clear

# Restart queue workers
php artisan queue:restart

# Check system status
php artisan about
```

---

**Your application is now ready for production deployment!** 🎉

Make sure to:

1. Update all placeholder values in `.env`
2. Set up SSL certificate
3. Configure your web server
4. Test thoroughly in staging first
