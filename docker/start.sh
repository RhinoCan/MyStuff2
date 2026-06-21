#!/bin/sh
set -e

cd /var/www/html

# Cache config for performance (safe to run every boot)
php artisan config:cache
php artisan route:cache
php artisan view:cache

# Run database migrations
php artisan migrate --force

# Start nginx + php-fpm via supervisor
exec supervisord -c /etc/supervisor/conf.d/supervisord.conf
