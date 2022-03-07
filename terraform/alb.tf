resource "aws_lb" "public" {
  name                       = "ecs-${var.project_name}-back-${var.env}"
  internal                   = false
  load_balancer_type         = "application"
  security_groups            = [aws_security_group.alb-sg.id]
  subnets                    = [aws_default_subnet.default_az1.id, aws_default_subnet.default_az2.id, aws_default_subnet.default_az3.id]
  enable_deletion_protection = false
}

resource "aws_lb_target_group" "backend" {
  name        = "ecs-${var.project_name}-back-${var.env}-target"
  port        = 80
  protocol    = "HTTP"
  target_type = "ip"
  vpc_id      = aws_default_subnet.default_az1.vpc_id

  health_check {
    enabled             = true
    unhealthy_threshold = 5
    timeout             = 40
    interval            = 60
    path                = "/healthcheck"
  }
}

resource "aws_lb_target_group" "frontend" {
  name        = "ecs-${var.project_name}-front-${var.env}-target"
  port        = 80
  protocol    = "HTTP"
  target_type = "ip"
  vpc_id      = aws_default_subnet.default_az1.vpc_id

  health_check {
    enabled             = true
    unhealthy_threshold = 5
    timeout             = 60
    interval            = 70
    path                = "/"
  }
}

resource "aws_lb_target_group" "admin" {
  name        = "ecs-${var.project_name}-admin-${var.env}-target"
  port        = 80
  protocol    = "HTTP"
  target_type = "ip"
  vpc_id      = aws_default_subnet.default_az1.vpc_id

  health_check {
    enabled             = true
    unhealthy_threshold = 5
    timeout             = 20
    path                = "/healthcheck"
  }
}

resource "aws_lb_listener" "public_http" {
  load_balancer_arn = aws_lb.public.arn
  port              = "80"
  protocol          = "HTTP"

  default_action {
    type = "redirect"

    redirect {
      port        = "443"
      protocol    = "HTTPS"
      status_code = "HTTP_301"
    }
  }
}


resource "aws_lb_listener" "public_https" {
  load_balancer_arn = aws_lb.public.arn
  port              = "443"
  protocol          = "HTTPS"
  ssl_policy        = "ELBSecurityPolicy-FS-1-2-Res-2020-10"
  certificate_arn   = "${var.certificate_arn}"

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.frontend.arn
  }
}

resource "aws_lb_listener_rule" "backend" {
  listener_arn = aws_lb_listener.public_https.arn
  priority     = 1

  action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.backend.arn
  }

  condition {
    host_header {
      values = [
        "${var.env == "prod" ? "api.${var.domain}" : "cnlp-api-${var.env}.${var.domain}"}"
      ]
    }
  }
}

resource "aws_lb_listener_rule" "admin" {
  listener_arn = aws_lb_listener.public_https.arn
  priority     = 2

  action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.admin.arn
  }

  condition {
    host_header {
      values = [
       "${var.env == "prod" ? "admin.${var.domain}" : "cnlp-admin-${var.env}.${var.domain}"}"
      ]
    }
  }
}
