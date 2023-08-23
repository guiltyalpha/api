//ALB secutiry group
resource "aws_security_group" "alb-sg" {
  name        = "alb-sg-${var.project_name}-${var.env}"
  description = "http and https"
  vpc_id      = aws_default_subnet.default_az1.vpc_id

  ingress {
    description = "https"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "http"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

//ECS secutiry group
resource "aws_security_group" "ecs-sg" {
  name = "ecs-${var.project_name}-${var.env}-sg"
  //description = ""
  vpc_id = aws_default_subnet.default_az1.vpc_id

  ingress {
    description     = "all from alb"
    from_port       = 3000
    to_port         = 3000
    protocol        = "tcp"
    security_groups = ["${aws_security_group.alb-sg.id}"]
  }

  ingress {
    description     = "all from alb"
    from_port       = 3030
    to_port         = 3030
    protocol        = "tcp"
    security_groups = ["${aws_security_group.alb-sg.id}"]
  }

  ingress {
    description     = "all from alb"
    from_port       = 3040
    to_port         = 3040
    protocol        = "tcp"
    security_groups = ["${aws_security_group.alb-sg.id}"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}

resource "aws_security_group" "rds-sg" {
  name = "rds-${var.project_name}-${var.env}-sg"
  //description = ""
  vpc_id = aws_default_subnet.default_az1.vpc_id

  ingress {
    description     = "ecs access"
    from_port       = 5432
    to_port         = 5432
    protocol        = "tcp"
    security_groups = ["${aws_security_group.ecs-sg.id}"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}
