terraform {
  backend "s3" {
    bucket  = "terraform-cnlp"
    key     = "terraform.tfstate"
    region  = "eu-central-1"
    encrypt = true
  }
}

variable "domain" {
  default = "mocstage.com"
}

variable "cpu_time" {
  type = number
}

variable "ram" {
  type = number
}

variable "project_name" {
  default = "terraform"
}

variable "branch" {
  default = "dev"
}

variable "github_repo_id" {
  default = "MoC-Web/repo"
}

variable "env" {
  default = "dev"
}

resource "random_id" "s3_bucket" {
  byte_length = 8
}

variable "kms_key_arn" {
}

resource "random_password" "password" {
  length           = 16
  special          = true
  override_special = "_%@"
}

resource "random_id" "s3_content_bucket" {
  byte_length = 8
}

variable "certificate_arn" {
  
}
