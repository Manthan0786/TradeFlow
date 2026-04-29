terraform {
  required_version = ">= 1.6.0"
}

provider "aws" {
  region = var.aws_region
}

variable "aws_region" {
  type    = string
  default = "us-east-1"
}

variable "db_password" {
  type      = string
  sensitive = true
}

resource "aws_s3_bucket" "artifacts" {
  bucket = "tradeflow-dev-artifacts"
}

resource "aws_kms_key" "app" {
  description             = "TradeFlow dev application key"
  deletion_window_in_days = 7
}

resource "aws_db_instance" "postgres" {
  identifier             = "tradeflow-dev-postgres"
  engine                 = "postgres"
  instance_class         = "db.t4g.micro"
  allocated_storage      = 20
  db_name                = "tradeflow"
  username               = "tradeflow"
  password               = var.db_password
  skip_final_snapshot    = true
  publicly_accessible    = false
  backup_retention_period = 7
}

resource "aws_elasticache_cluster" "redis" {
  cluster_id           = "tradeflow-dev-redis"
  engine               = "redis"
  node_type            = "cache.t4g.micro"
  num_cache_nodes      = 1
  parameter_group_name = "default.redis7"
  port                 = 6379
}

resource "aws_cloudwatch_log_group" "api" {
  name              = "/tradeflow/dev/api"
  retention_in_days = 14
}

resource "aws_cloudwatch_log_group" "worker" {
  name              = "/tradeflow/dev/worker"
  retention_in_days = 14
}
