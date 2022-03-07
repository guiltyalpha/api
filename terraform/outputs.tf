output "env" {
  value       = var.env
  description = "environment:"
}

output "project" {
  value       = var.project_name
  description = "project:"
}

output "region" {
  value       = var.region
  description = "aws region:"
}

output "alb-dns-entry" {
  value       = aws_lb.public.dns_name
  description = "alb dns:"
}

output "rds-endpoint" {
  value       = aws_db_instance.default.endpoint
  description = "rds endpoint:"
}

output "rds-db-name" {
  value       = aws_db_instance.default.name
  description = "rds db name:"
}

output "rds-password" {
  value       = random_password.password.result
  description = "rds password:"
  sensitive   = "true"
}

output "s3-public-bucket" {
  value       = aws_s3_bucket.s3-public.bucket
  description = "public bucket s3:"
}

