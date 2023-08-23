resource "aws_cloudwatch_log_group" "backend" {
  name = "/ecs/${var.project_name}-backend-${var.env}"
}

resource "aws_cloudwatch_log_group" "migration" {
  name = "/ecs/${var.project_name}-migration-${var.env}"
}

resource "aws_cloudwatch_log_group" "admin" {
  name = "/ecs/${var.project_name}-admin-${var.env}"
}

resource "aws_cloudwatch_log_group" "frontend" {
  name = "/ecs/${var.project_name}-frontend-${var.env}"
}