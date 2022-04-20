//S3 for CodePipeline
resource "aws_s3_bucket" "codepipeline_bucket" { # Sensitive
  bucket = "codepipeline-bucket-${var.env}-${random_id.s3_bucket.dec}"
  acl    = "private"
  force_destroy = true
}

resource "aws_codestarconnections_connection" "main" {
  name          = "main"
  provider_type = "GitHub"
}


//CodeBuild IAM
resource "aws_iam_role" "codebuild_role" {
  name = "terraform-codebuild-service-role-${var.env}"
  assume_role_policy = <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "codebuild.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF
}

resource "aws_iam_role_policy" "codebuild-access-policy" {
  role   = aws_iam_role.codebuild_role.name
  policy = file("IAM/CodeBuildAccessPolicy.json")
}

//CodeBuild buildspec
data "template_file" "codebuild_backend" {
  template = file("CodeBuild_deployments/backend.yaml")
  vars = {
    ecr_url = aws_ecr_repository.backend.repository_url
  }
}

data "template_file" "codebuild_rds-backup" {
  template = file("CodeBuild_deployments/rds-backup.yaml")
  vars = {
    rds_db_name = "cnlp-${var.env}"
  }
}

data "template_file" "codebuild_frontend" {
  template = file("CodeBuild_deployments/frontend.yaml")
  vars = {
    ecr_url = aws_ecr_repository.backend.repository_url
  }
}

data "template_file" "codebuild_admin" {
  template = file("CodeBuild_deployments/admin.yaml")
  vars = {
    ecr_url = aws_ecr_repository.admin.repository_url
  }
}

//CodeBuild 
resource "aws_codebuild_project" "codebuild_build_backend" {
  name           = "${var.project_name}-backend-${var.env}"
  build_timeout  = "30"
  queued_timeout = "120"
  service_role   = aws_iam_role.codebuild_role.arn

  artifacts {
    type = "CODEPIPELINE"
  }

  environment {
    compute_type                = "BUILD_GENERAL1_SMALL"
    image                       = "aws/codebuild/amazonlinux2-x86_64-standard:3.0"
    type                        = "LINUX_CONTAINER"
    image_pull_credentials_type = "CODEBUILD"
    privileged_mode             = "true"

  }
  logs_config {
    cloudwatch_logs {
      group_name  = "cloudbuild-${var.project_name}-backend-${var.env}"
      stream_name = "/aws/codebuild/${var.project_name}-backend-${var.env}"
    }
  }

  source {
    type      = "CODEPIPELINE"
    buildspec = data.template_file.codebuild_backend.rendered
  }

  tags = {
    Environment = var.env
    Project     = var.project_name
  }
}

resource "aws_codebuild_project" "codebuild_build_rds-backup" {
  name           = "${var.project_name}-rds-backup-${var.env}"
  build_timeout  = "30"
  queued_timeout = "120"
  service_role   = aws_iam_role.codebuild_role.arn

  artifacts {
    type = "CODEPIPELINE"
  }

  environment {
    compute_type                = "BUILD_GENERAL1_SMALL"
    image                       = "aws/codebuild/amazonlinux2-x86_64-standard:3.0"
    type                        = "LINUX_CONTAINER"
    image_pull_credentials_type = "CODEBUILD"
    privileged_mode             = "false"

  }
  logs_config {
    cloudwatch_logs {
      group_name  = "cloudbuild-${var.project_name}-rds-backup-${var.env}"
      stream_name = "/aws/codebuild/${var.project_name}-rds-backup-${var.env}"
    }
  }

  source {
    type      = "CODEPIPELINE"
    buildspec = data.template_file.codebuild_rds-backup.rendered
  }

  tags = {
    Environment = var.env
    Project     = var.project_name
  }
}


resource "aws_codebuild_project" "codebuild_build_admin" {
  name           = "${var.project_name}-admin-${var.env}"
  build_timeout  = "30"
  queued_timeout = "120"
  service_role   = aws_iam_role.codebuild_role.arn

  artifacts {
    type = "CODEPIPELINE"
  }

  environment {
    compute_type                = "BUILD_GENERAL1_SMALL"
    image                       = "aws/codebuild/amazonlinux2-x86_64-standard:3.0"
    type                        = "LINUX_CONTAINER"
    image_pull_credentials_type = "CODEBUILD"
    privileged_mode             = "true"

  }
  logs_config {
    cloudwatch_logs {
      group_name  = "cloudbuild-${var.project_name}-admin-${var.env}"
      stream_name = "/aws/codebuild/${var.project_name}-admin-${var.env}"
    }
  }

  source {
    type      = "CODEPIPELINE"
    buildspec = data.template_file.codebuild_admin.rendered
  }

  tags = {
    Environment = var.env
    Project     = var.project_name
  }
}

resource "aws_codebuild_project" "codebuild_build_frontend" {
  name           = "${var.project_name}-frontend-${var.env}"
  build_timeout  = "30"
  queued_timeout = "120"
  service_role   = aws_iam_role.codebuild_role.arn

  artifacts {
    type = "CODEPIPELINE"
  }

  environment {
    compute_type                = "BUILD_GENERAL1_SMALL"
    image                       = "aws/codebuild/amazonlinux2-x86_64-standard:3.0"
    type                        = "LINUX_CONTAINER"
    image_pull_credentials_type = "CODEBUILD"
    privileged_mode             = "true"

  }
  logs_config {
    cloudwatch_logs {
      group_name  = "cloudbuild-${var.project_name}-frontend-${var.env}"
      stream_name = "/aws/codebuild/${var.project_name}-frontend-${var.env}"
    }
  }

  source {
    type      = "CODEPIPELINE"
    buildspec = data.template_file.codebuild_frontend.rendered
  }

  tags = {
    Environment = var.env
    Project     = var.project_name
  }
}

//CodePipeline IAM
resource "aws_iam_role" "codepipeline_role" {
  name = "terraform-codepipeline-service-role-${var.env}"
  assume_role_policy = <<EOF
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Service": "codepipeline.amazonaws.com"
      },
      "Action": "sts:AssumeRole"
    }
  ]
}
EOF
}

resource "aws_iam_role_policy" "codepipeline_policy" {
  //name = "codepipeline-service-role"
  role   = aws_iam_role.codepipeline_role.id
  policy = file("IAM/CodePipelineAccessPolicy.json")
}

//CodePipeline
resource "aws_codepipeline" "codepipeline" {
  name     = "${var.project_name}-${var.env}"
  role_arn = aws_iam_role.codepipeline_role.arn

  artifact_store {
    location = aws_s3_bucket.codepipeline_bucket.bucket
    type     = "S3"
  }

  stage {
    name = "Source"

    action {
      name             = "Source"
      category         = "Source"
      owner            = "AWS"
      provider         = "CodeStarSourceConnection"
      version          = "1"
      output_artifacts = ["source_output"]

      configuration = {
        ConnectionArn    = aws_codestarconnections_connection.main.arn
        FullRepositoryId = "${var.github_repo_id}"
        BranchName       = "${var.branch}"
      }
    }
  }
  stage {
  name = "RDSBackup"
    action {
      name             = "Build"
      category         = "Build"
      owner            = "AWS"
      provider         = "CodeBuild"
      input_artifacts  = ["source_output"]
      version          = "1"

      configuration = {
        ProjectName = "${var.project_name}-rds-backup-${var.env}"
      }
    }
  }
  stage {
    name = "Build"
    action {
      name             = "BuildBackend"
      category         = "Build"
      owner            = "AWS"
      provider         = "CodeBuild"
      input_artifacts  = ["source_output"]
      output_artifacts = ["build_output"]
      version          = "1"

      configuration = {
        ProjectName = "${var.project_name}-backend-${var.env}"
      }
    }
      action {
      name             = "BuildFrontend"
      category         = "Build"
      owner            = "AWS"
      provider         = "CodeBuild"
      input_artifacts  = ["source_output"]
      output_artifacts = ["build_output_frontend"]
      version          = "1"

      configuration = {
        ProjectName = "${var.project_name}-frontend-${var.env}"
      }
    }
    action {
      name             = "BuildAdmin"
      category         = "Build"
      owner            = "AWS"
      provider         = "CodeBuild"
      input_artifacts  = ["source_output"]
      output_artifacts = ["build_output_admin"]
      version          = "1"

      configuration = {
        ProjectName = "${var.project_name}-admin-${var.env}"
      }
    }
  }

  stage {
    name = "Deploy"

    action {
      name            = "Deploy"
      category        = "Deploy"
      owner           = "AWS"
      provider        = "ECS"
      input_artifacts = ["build_output"]
      version         = "1"

      configuration = {
        ClusterName       = "${var.project_name}-${var.env}"
        ServiceName       = "${var.project_name}-backend-${var.env}"
        DeploymentTimeout = "10"
      }
    }

    action {
      name            = "DeployFrontend"
      category        = "Deploy"
      owner           = "AWS"
      provider        = "ECS"
      input_artifacts = ["build_output_frontend"]
      version         = "1"

      configuration = {
        ClusterName       = "${var.project_name}-${var.env}"
        ServiceName       = "${var.project_name}-frontend-${var.env}"
        DeploymentTimeout = "10"
      }
    }

    action {
      name            = "DeployAdmin"
      category        = "Deploy"
      owner           = "AWS"
      provider        = "ECS"
      input_artifacts = ["build_output_admin"]
      version         = "1"

      configuration = {
        ClusterName       = "${var.project_name}-${var.env}"
        ServiceName       = "${var.project_name}-admin-${var.env}"
        DeploymentTimeout = "10"
      }
    }
  }
}
