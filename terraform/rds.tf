resource "aws_db_subnet_group" "default" {
  name       = "main-${var.env}"
  subnet_ids = [aws_default_subnet.default_az1.id, aws_default_subnet.default_az2.id, aws_default_subnet.default_az3.id]

  tags = {
    Name = "Main for ${var.env}"
  }
}

resource "aws_db_instance" "default" {
  allocated_storage    = 10
  max_allocated_storage = 30
  engine               = "postgres"
  engine_version       = "14.1"
  instance_class       = "db.t3.micro"
  name                 = "${var.env}"
  identifier           = "cnlp-${var.env}"
  username             = "postgres"
  password             = "${random_password.password.result}"
  skip_final_snapshot  = true
  apply_immediately    = "${var.env == "prod" ? "false" : "true"}"
  db_subnet_group_name = "${aws_db_subnet_group.default.name}"
  kms_key_id           = "${var.kms_key_arn}"
  storage_encrypted    = true
  storage_type         = "gp2"
  backup_retention_period = 7
  backup_window        = "00:00-01:00"
  maintenance_window   = "Sat:01:10-Sat:02:10"
  vpc_security_group_ids = [ aws_security_group.rds-sg.id ]
  timeouts {
    create = "15m"
    delete = "30m"
  }
}

