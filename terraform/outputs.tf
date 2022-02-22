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

output "rds-password" {
  value       = random_password.password.result
  description = "rds password:"
  sensitive   = "true"
}


