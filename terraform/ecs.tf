//ECS task definition
data "template_file" "backend" {
  template = file("ECS_tasks/backend.json")
  vars = {
    region = var.region
    project_name = var.project_name
    env = var.env
    ecr_url = aws_ecr_repository.backend.repository_url
    s3_env_url = "arn:aws:s3:::codepipeline-bucket-${var.env}-${random_id.s3_bucket.dec}/${var.env}.env"
  }
}

data "template_file" "frontend" {
  template = file("ECS_tasks/frontend.json")
  vars = {
    region = var.region
    project_name = var.project_name
    env = var.env
    ecr_url = aws_ecr_repository.backend.repository_url
    s3_env_url = "arn:aws:s3:::codepipeline-bucket-${var.env}-${random_id.s3_bucket.dec}/${var.env}.env"
  }
}

data "template_file" "admin" {
  template = file("ECS_tasks/admin.json")
  vars = {
    region = var.region
    project_name = var.project_name
    env = var.env
    ecr_url = aws_ecr_repository.admin.repository_url
    s3_env_url = "arn:aws:s3:::codepipeline-bucket-${var.env}-${random_id.s3_bucket.dec}/${var.env}.env"
  }
}

//ECS IAM Service role
resource "aws_iam_role" "ecs-task-execution-role" {
  name = "X_AmazonECSTaskExecutionRole-${var.env}"
  assume_role_policy = <<EOF
{
  "Version": "2008-10-17",
  "Statement": [
    {
      "Sid": "",
      "Effect": "Allow",
      "Principal": {
        "Service": "ecs-tasks.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF
}

resource "aws_iam_role_policy_attachment" "ecs-task-execution-role-policy-attachment" {
  role   = aws_iam_role.ecs-task-execution-role.id
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"

}

//ECS IAM Service S3 policy 
resource "aws_iam_policy" "ecs-task-policy-get-S3" {
  name = "ecs-service-policy-${var.env}"
  policy = <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetObject"
      ],
      "Resource": "arn:aws:s3:::codepipeline-bucket-${var.env}-${random_id.s3_bucket.dec}/${var.env}.env"
    },
    {
      "Effect": "Allow",
      "Action": [
        "s3:GetBucketLocation"
      ],
      "Resource": "arn:aws:s3:::codepipeline-bucket-${var.env}-${random_id.s3_bucket.dec}"
    
    }
  ]
  }
  EOF
}

resource "aws_iam_role_policy_attachment" "ecs-task-role-get-S3-attachment" {
  //name = "codepipeline-service-role"
  role   = aws_iam_role.ecs-task-execution-role.id
  policy_arn =  aws_iam_policy.ecs-task-policy-get-S3.arn

}

//ECS IAM Task role
resource "aws_iam_role" "ecs-task-role" {
  name = "X_AmazonECSTaskRole-${var.env}"
  assume_role_policy = <<EOF
{
  "Version": "2008-10-17",
  "Statement": [
    {
      "Sid": "",
      "Effect": "Allow",
      "Principal": {
        "Service": "ecs-tasks.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF
}

resource "aws_iam_policy" "ecs-task-policy-S3" {
  name = "ecs-task-policy-s3-access"

  policy = <<EOF
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "ListObjectsInBucket",
            "Effect": "Allow",
            "Action": ["s3:ListBucket"],
            "Resource": ["${aws_s3_bucket.s3-public.arn}"]
        },
        {
            "Sid": "AllObjectActions",
            "Effect": "Allow",
            "Action": "s3:*Object",
            "Resource": ["${aws_s3_bucket.s3-public.arn}/*"]
        }
    ]
}
  EOF
}

resource "aws_iam_role_policy_attachment" "ecs-task-role-S3-attachment" {
  role   = aws_iam_role.ecs-task-role.id
  policy_arn =  aws_iam_policy.ecs-task-policy-S3.arn
}

//ECS cluster
resource "aws_ecs_cluster" "default" {
  name = "${var.project_name}-${var.env}"
  setting {
    name  = "containerInsights"
    value = "disabled"
  }
}

//ECS task definition
resource "aws_ecs_task_definition" "task-backend" {
  family                   = "${var.project_name}-backend-${var.env}"
  execution_role_arn       = aws_iam_role.ecs-task-execution-role.arn
  requires_compatibilities = ["FARGATE"]
  cpu                      = var.cpu_time
  memory                   = var.ram
  network_mode             = "awsvpc"
  container_definitions    = data.template_file.backend.rendered
}

resource "aws_ecs_task_definition" "task-frontend" {
  family                   = "${var.project_name}-frontend-${var.env}"
  execution_role_arn       = aws_iam_role.ecs-task-execution-role.arn
  requires_compatibilities = ["FARGATE"]
  cpu                      = 1024
  memory                   = 2048
  network_mode             = "awsvpc"
  container_definitions    = data.template_file.frontend.rendered
}

resource "aws_ecs_task_definition" "task-admin" {
  family                   = "${var.project_name}-admin-${var.env}"
  execution_role_arn       = aws_iam_role.ecs-task-execution-role.arn
  task_role_arn            = aws_iam_role.ecs-task-role.arn
  requires_compatibilities = ["FARGATE"]
  cpu                      = var.cpu_time
  memory                   = var.ram
  network_mode             = "awsvpc"
  container_definitions    = data.template_file.admin.rendered
}

//ECS service definition
resource "aws_ecs_service" "service-frontend" {
  name            = "${var.project_name}-frontend-${var.env}"
  cluster         = aws_ecs_cluster.default.id
  task_definition = aws_ecs_task_definition.task-frontend.arn
  desired_count   = 1
  launch_type     = "FARGATE"

  deployment_circuit_breaker {
    enable = true
    rollback = true
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.frontend.arn
    container_name   = "frontend"
    container_port   = 3000
  }

  network_configuration {
    subnets          = [aws_default_subnet.default_az1.id, aws_default_subnet.default_az2.id, aws_default_subnet.default_az3.id]
    assign_public_ip = true
    security_groups  = [aws_security_group.ecs-sg.id]
  }

  lifecycle {
    ignore_changes = [task_definition]
  }
}

resource "aws_ecs_service" "service-backend" {
  name            = "${var.project_name}-backend-${var.env}"
  cluster         = aws_ecs_cluster.default.id
  task_definition = aws_ecs_task_definition.task-backend.arn
  desired_count   = 1
  launch_type     = "FARGATE"

  deployment_circuit_breaker {
    enable = true
    rollback = true
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.backend.arn
    container_name   = "backend"
    container_port   = 3030
  }

  network_configuration {
    subnets          = [aws_default_subnet.default_az1.id, aws_default_subnet.default_az2.id, aws_default_subnet.default_az3.id]
    assign_public_ip = true
    security_groups  = [aws_security_group.ecs-sg.id]
  }

  lifecycle {
    ignore_changes = [task_definition]
  }
}

resource "aws_ecs_service" "service-admin" {
  name            = "${var.project_name}-admin-${var.env}"
  cluster         = aws_ecs_cluster.default.id
  task_definition = aws_ecs_task_definition.task-admin.arn
  desired_count   = 1
  launch_type     = "FARGATE"
  
  deployment_circuit_breaker {
    enable = true
    rollback = true
  }

  load_balancer {
    target_group_arn = aws_lb_target_group.admin.arn
    container_name   = "admin"
    container_port   = 3040
  }

  network_configuration {
    subnets          = [aws_default_subnet.default_az1.id, aws_default_subnet.default_az2.id, aws_default_subnet.default_az3.id]
    assign_public_ip = true
    security_groups  = [aws_security_group.ecs-sg.id]
  }

  lifecycle {
    ignore_changes = [task_definition]
  }
}
