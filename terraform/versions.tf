variable "region" {
  description = "Current region"
}

# Configure the AWS Provider
provider "aws" {
  region = var.region
}

terraform {
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "3.37.0"
    }
  }
#  required_version = "~> 0.15"
}
